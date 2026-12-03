// Mt Hood opening, adapted from the CDEV-92 expedition prototype.
// USGS 3DEP / USDA NAIP public-domain terrain; no game state or continuous render loop.
import {
	BufferAttribute,
	BufferGeometry,
	DataTexture,
	GLSL3,
	LinearFilter,
	LinearMipmapLinearFilter,
	Mesh,
	PerspectiveCamera,
	RGBAFormat,
	Scene,
	ShaderMaterial,
	Texture,
	UnsignedByteType,
	Vector3,
	WebGLRenderer
} from 'three';
const KM = 1 / 1000;
export async function createExpedition(canvas, o) {
	const meta = await (await checkedFetch(`${o.base}terrain.json`, o.signal)).json();
	const [heightBlob, photo] = await Promise.all([checkedFetch(`${o.base}heights-${o.grid}.png`, o.signal).then((r) => r.blob()), loadImage(`${o.base}photo-${o.photo}.webp`, o.signal)]);
	o.signal?.throwIfAborted();
	const n = o.grid;
	const heights = await decodeHeights(heightBlob, n, meta.heights);
	o.signal?.throwIfAborted();
	const side = meta.groundMetres * KM;

	// ---- the ground
	const pos = new Float32Array(n * n * 3);
	for (let y = 0; y < n; y++)
		for (let x = 0; x < n; x++) {
			const i = y * n + x;
			pos.set([(x / (n - 1) - 0.5) * side, heights[i] * KM, (y / (n - 1) - 0.5) * side], i * 3);
		}
	const index = new Uint32Array((n - 1) * (n - 1) * 6);
	for (let y = 0, k = 0; y < n - 1; y++)
		for (let x = 0; x < n - 1; x++, k += 6) {
			const a = y * n + x;
			index.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], k);
		}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(pos, 3));
	geometry.setIndex(new BufferAttribute(index, 1));

	const h = (x, y) => heights[Math.min(n - 1, Math.max(0, y)) * n + Math.min(n - 1, Math.max(0, x))] * KM;
	const cell = side / (n - 1);
	const nrm = new Uint8Array(n * n * 4);
	const v3 = new Vector3();
	for (let y = 0; y < n; y++)
		for (let x = 0; x < n; x++) {
			v3.set(-(h(x + 1, y) - h(x - 1, y)) / (2 * cell), 1, -(h(x, y + 1) - h(x, y - 1)) / (2 * cell)).normalize();
			nrm.set([(v3.x * 0.5 + 0.5) * 255, (v3.y * 0.5 + 0.5) * 255, (v3.z * 0.5 + 0.5) * 255, 255], (y * n + x) * 4);
		}
	const normalTex = new DataTexture(nrm, n, n, RGBAFormat, UnsignedByteType);
	normalTex.minFilter = LinearMipmapLinearFilter;
	normalTex.magFilter = LinearFilter;
	normalTex.generateMipmaps = true;
	normalTex.needsUpdate = true;
	const photoTex = new Texture(photo);
	photoTex.minFilter = LinearMipmapLinearFilter;
	photoTex.anisotropy = 4;
	photoTex.needsUpdate = true;

	const uniforms = {
		uNormal: { value: normalTex },
		uPhoto: { value: photoTex },
		uSide: { value: side },
		uSun: { value: new Vector3(0.55, 0.62, 0.42).normalize() },
		uHazeCol: { value: new Vector3(0.8, 0.86, 0.93) },
		uHaze: { value: o.haze },
		uDay: { value: o.day ?? 1 },
		uPx: { value: 1 }
	};
	const material = new ShaderMaterial({
		transparent: true,
		uniforms,
		glslVersion: GLSL3,
		vertexShader: /* glsl */ `
			uniform float uSide;
			out vec2 vUv;
			out float vMetres;
			out vec3 vWorld;
			void main() {
				vUv = position.xz / uSide + 0.5;
				vMetres = position.y * 1000.0;
				vWorld = position;
				gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
			}`,
		fragmentShader: /* glsl */ `
			uniform sampler2D uNormal;
			uniform sampler2D uPhoto;
			uniform float uSide;
			uniform vec3 uSun;
			uniform vec3 uHazeCol;
			uniform float uHaze;
			uniform float uDay;
			uniform float uPx;
			in vec2 vUv;
			in float vMetres;
			in vec3 vWorld;
			layout(location = 0) out highp vec4 fragColor;

			float contour(float every, float px) {
				float f = vMetres / every, w = fwidth(f);
				float d = abs(fract(f + 0.5) - 0.5) / max(w, 1e-5);
				return (1.0 - smoothstep(px * 0.5, px * 0.5 + 1.0, d)) * (1.0 - smoothstep(0.18, 0.45, w));
			}
			void main() {
				vec3 n = normalize(texture(uNormal, vUv).xyz * 2.0 - 1.0);
				// the sun climbs from a low dawn in the east to the day's light; before that, only the moon
				vec3 sun = normalize(mix(vec3(0.9, 0.1, 0.15), uSun, smoothstep(0.35, 0.9, uDay)));
				float lambert = max(dot(n, sun), 0.0);
				vec3 albedo = texture(uPhoto, vUv).rgb;
				float lum = dot(albedo, vec3(0.3, 0.59, 0.11));
				float blue = smoothstep(0.04, 0.16, albedo.b - max(albedo.r, albedo.g));
				albedo = mix(albedo, lum * vec3(0.9, 0.95, 1.06), blue * 0.8);
				vec3 lit = albedo * (0.58 + 0.66 * lambert);
				float dawn = smoothstep(0.1, 0.45, uDay) * (1.0 - smoothstep(0.55, 0.9, uDay));
				lit *= mix(vec3(1.0), vec3(1.1, 0.95, 0.85), dawn);
				vec3 moon = vec3(0.03, 0.045, 0.08) + pow(lum, 1.15) * vec3(0.46, 0.56, 0.8) * (0.3 + 1.1 * max(dot(n, normalize(vec3(-0.5, 0.7, 0.3))), 0.0));
				float light = smoothstep(0.08, 0.75, uDay);
				albedo = mix(moon, lit, light);

				float dist = length(vWorld - cameraPosition);
				float near = 1.0 - smoothstep(3.0, 12.0, dist);
				float minor = contour(100.0, 0.8 * uPx) * near, major = contour(500.0, 1.5 * uPx) * (0.35 + 0.65 * near);
				// at night the map's lines are what you can see; by day the real ground takes over
				vec3 lineCol = mix(vec3(0.45, 0.8, 1.0), vec3(1.0, 0.98, 0.92), light);
				albedo = mix(albedo, lineCol, max(minor * mix(0.55, 0.16, light), major * mix(0.9, 0.38, light)));

				// haze: what is still unknown. Distance haze always; a veil on top while there is much to learn
				float density = 0.04 + uHaze * (0.08 + 0.14 * light);
				float fog = 1.0 - exp(-dist * density);
				vec3 hz = mix(vec3(0.06, 0.09, 0.17), vec3(0.62, 0.56, 0.62), smoothstep(0.05, 0.45, uDay));
				hz = mix(hz, uHazeCol, smoothstep(0.45, 0.95, uDay));
				vec3 col = mix(albedo, hz, clamp(fog, 0.0, 0.95));
				col = mix(col, hz, uHaze * 0.35);
				vec2 e = abs(vUv - 0.5);
				float edge = smoothstep(0.36, 0.5, max(e.x, e.y));
				col = mix(col, hz, edge * 0.6);
				fragColor = vec4(col, 1.0 - edge);
			}`
	});

	const mesh = new Mesh(geometry, material);
	mesh.frustumCulled = false;
	const scene = new Scene();
	// One sky triangle and one terrain draw share the opening's single context.
	const skyGeometry = new BufferGeometry();
	skyGeometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
	const skyMaterial = new ShaderMaterial({
		uniforms: { uDay: uniforms.uDay, uAspect: { value: 1.6 } }, depthTest: false, depthWrite: false,
		vertexShader: `varying vec2 vSky; void main() { vSky = position.xy * 0.5 + 0.5; gl_Position = vec4(position, 1.0); }`,
		fragmentShader: `
			uniform float uDay; uniform float uAspect; varying vec2 vSky;
			void main() {
				float light = smoothstep(0.08, 0.9, uDay);
				vec3 night = mix(vec3(0.15, 0.17, 0.22), vec3(0.055, 0.07, 0.105), vSky.y);
				vec3 day = mix(vec3(0.8, 0.86, 0.93), vec3(0.27, 0.48, 0.72), vSky.y);
				float dawn = smoothstep(0.1, 0.45, uDay) * (1.0 - smoothstep(0.55, 0.9, uDay));
				vec3 col = mix(night, day, light) + dawn * vec3(0.2, 0.07, 0.01) * (1.0 - vSky.y);
				float moon = 1.0 - smoothstep(0.016, 0.023, length((vSky - vec2(0.8, 0.85)) * vec2(uAspect, 1.0)));
				gl_FragColor = vec4(mix(col, vec3(0.85, 0.86, 0.81), moon * (1.0 - light)), 1.0);
			}`
	});
	const sky = new Mesh(skyGeometry, skyMaterial);
	sky.frustumCulled = false;
	sky.renderOrder = -1;
	scene.add(sky, mesh);
	o.signal?.throwIfAborted();
	const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
	// A failed shader must keep the still, rather than fade to an empty sky.
	renderer.debug.onShaderError = () => { throw new Error('Terrain shader unavailable'); };
	renderer.setClearColor(0x000000, 0);
	const fov = o.fov ?? 40;
	const camera = new PerspectiveCamera(fov, 1, 0.05, 80);

	const heightAtUv = (u, v) => {
		const fx = u * (n - 1), fy = v * (n - 1);
		if (fx < 0 || fy < 0 || fx > n - 1 || fy > n - 1) return -1;
		const ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
		return (h(ix, iy) * (1 - tx) + h(ix + 1, iy) * tx) * (1 - ty) + (h(ix, iy + 1) * (1 - tx) + h(ix + 1, iy + 1) * tx) * ty;
	};
	const toWorld = (uv, lift = 0) => new Vector3((uv[0] - 0.5) * side, heightAtUv(uv[0], uv[1]) + lift, (uv[1] - 0.5) * side);

	function place(p) {
		const at = toWorld(p.at);
		const hd = (p.heading * Math.PI) / 180, pt = (p.pitch * Math.PI) / 180;
		const dir = new Vector3(Math.sin(hd) * Math.cos(pt), -Math.sin(pt), -Math.cos(hd) * Math.cos(pt));
		camera.position.copy(at).addScaledVector(dir, -p.range);
		camera.lookAt(at);
	}
	let w = 0, hgt = 0;
	function resize() {
		const r = canvas.getBoundingClientRect();
		if (r.width === w && r.height === hgt) return;
		w = r.width;
		hgt = r.height;
		const dpr = Math.min(devicePixelRatio, 1.25);
		renderer.setPixelRatio(dpr);
		renderer.setSize(w, hgt, false);
		camera.aspect = w / hgt;
		skyMaterial.uniforms.uAspect.value = w / hgt;
		camera.fov = camera.aspect < 1 ? Math.min(78, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (1.6 / camera.aspect) * 0.62) * 180) / Math.PI) : fov;
		if (o.lift || o.shiftX) camera.setViewOffset(w, hgt, -(o.shiftX ?? 0) * w, (o.lift ?? 0) * hgt, w, hgt);
		camera.updateProjectionMatrix();
		uniforms.uPx.value = dpr;
	}

	let disposed = false;
	let first = true;
	let pose = { ...o.pose };
	function draw() {
		if (disposed || document.hidden) return;
		resize();
		place(pose);
		renderer.render(scene, camera);
		if (first) { first = false; o.onFirstFrame?.(); }
	}
	return {
		// The scroll controller batches these setters and draws only when progress changes.
		setDay(value) { uniforms.uDay.value = Math.min(1, Math.max(0, value)); },
		flyTo(value) { pose = value; },
		draw,
		dispose() {
			if (disposed) return;
			disposed = true;
			geometry.dispose();
			skyGeometry.dispose();
			skyMaterial.dispose();
			material.dispose();
			normalTex.dispose();
			photoTex.dispose();
			photo.close();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}

async function checkedFetch(src, signal) {
	const response = await fetch(src, { signal });
	if (!response.ok) throw new Error(`Terrain asset failed: ${response.status}`);
	return response;
}

async function loadImage(src, signal) {
	const blob = await (await checkedFetch(src, signal)).blob();
	return createImageBitmap(blob, { imageOrientation: 'flipY' });
}

async function decodeHeights(blob, n, enc) {
	const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
	const c = new OffscreenCanvas(n, n), g = c.getContext('2d', { willReadFrequently: true });
	if (!g) { bmp.close(); throw new Error('Height decode unavailable'); }
	g.drawImage(bmp, 0, 0);
	bmp.close();
	const px = g.getImageData(0, 0, n, n).data;
	const out = new Float32Array(n * n);
	let max = 0;
	for (let i = 0; i < n * n; i++) max = Math.max(max, (out[i] = enc.base + (px[i * 4] * 256 + px[i * 4 + 1]) / enc.step));
	if (Math.abs(max - enc.max) > 60) console.warn(`[expedition] decoded heights peak at ${max.toFixed(0)} m, expected about ${enc.max.toFixed(0)} m`);
	return out;
}
