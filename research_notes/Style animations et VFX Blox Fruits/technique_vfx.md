# Technical production of anime-style combat VFX on Roblox

**Scope warning.** Everything here is *generic Roblox technique*. It does not show how Blox Fruits builds its effects internally. No source found documents that, and no Blox Fruits file was consulted.

**Evidence labels**
- **[FULL]** = I read the page or source file itself (documentation page, or the named part of a repository).
- **[EXCERPT]** = I saw only a web-search summary of the page. devforum.roblox.com and create.roblox.com are blocked in this session, so every DevForum claim is at this level: verify before relying on it.
- **[INFERENCE]** = my own deduction, not stated by a source.

**Source quality.** Roblox creator-docs (`main`, read 2026-12-27) is authoritative. The two code repositories supplying most numbers are small community projects, not studio standards:
- EasyVFX, commit `39d9144`, 2026-12-15
- Willikk/Roblox, commit `c77902e`, 2026-09-28

Their numbers are *working starting values*, not measured optima. I read the code but ran none of it. Code blocks marked "sketch" are mine and untested in Studio.

## 1. How is each effect type built (mesh, flipbook, beam, trail, highlight, material)?

### Takeaway
Silhouettes come from geometry (meshes or curved Beams); textures and particles add soft detail, sparks and dust. Each effect is a stack of 3 to 6 short layers with offset timings, not one object.

### Cited Findings

**Choosing the primitive**
- Soft mass, glow, smoke, sparks: ParticleEmitter. Fixed shape between two points (band, ring, arc, bolt): Beam. Streak behind something moving: Trail. Whole-character glow: Highlight. Whole screen: post effects. Light on surroundings: PointLight. [FULL] — [EasyVFX sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- "Hard edges from geometry, not textures": an enlarged particle texture blurs or pixelates, while Beam, Neon and mesh edges are rasterised at screen resolution. [FULL] — [EasyVFX sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- Mesh squash/stretch is that library's preferred route for slashes, rings, domes and spikes; Beams are the zero-asset fallback. [FULL] — [Willikk SKILL.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/SKILL.md)

**What can and cannot animate a texture (critical)**

| Host | Property | Evidence and limits |
|---|---|---|
| Beam | `TextureSpeed`, cycles/s, negative reverses, default 1 | Native scrolling. [FULL] — [Beam reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/Beam.yaml) |
| Texture | `OffsetStudsU/V`, `StudsPerTileU/V` | Officially shown tweened with TweenService. [FULL] — [Textures and decals](https://github.com/Roblox/creator-docs/blob/main/content/en-us/parts/textures-decals.md) |
| Decal | `UVOffset`, `UVScale` (Vector2) | Documented as added to / multiplied by UVs, so scrolling and spritesheets are possible. [FULL] — [Decal reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/Decal.yaml). Willikk warns of performance/distance artefacts. [FULL] — [uv_scrolling_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/uv_scrolling_guide.md) |
| MeshPart.TextureID | none; swap the image per frame | "Cannot be offset; animate by swapping frames". [FULL] — [TextureAnimator.luau](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/src/shared/VFX/TextureAnimator.luau). Docs confirm texture is changeable at runtime, `MeshId` is not. [FULL] — [MeshPart reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/MeshPart.yaml) |
| SurfaceAppearance | `Color`, `EmissiveStrength`, `EmissiveTint` scriptable; the colour map is plugin-write only | [FULL] — [SurfaceAppearance reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/SurfaceAppearance.yaml) |
| ParticleEmitter | native flipbook | 2x2, 4x4, 8x8 or `Custom` (`FlipbookSizeX/Y`); max 30 fps; modes Loop, OneShot, PingPong, Random. [FULL] — [Particle emitters](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/particle-emitters.md) |

- **Mapping on a mesh is disputed.** Willikk says Texture/Decal are *projected on a face*, not mapped to the mesh UVs. [FULL] — [uv_scrolling_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/uv_scrolling_guide.md). DevForum says Texture instances map properly onto curved surfaces and a well-unwrapped mesh can be scrolled. [EXCERPT] — [Scrollable textures for MeshParts](https://devforum.roblox.com/t/scrollable-textures-for-meshparts/2820890). Test on your own mesh first.
- **Transparent mesh textures, a common trap.** EasyVFX found in Studio that `TextureID` alpha does not cut out a MeshPart: transparent texels show the part's `Color`. `SurfaceAppearance` with `AlphaMode = Transparency` does cut out. [FULL] — [meshgen.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/meshgen.md). Willikk instead recommends `TextureID` with alpha gradients. [FULL] — [blender_pipeline.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/blender_pipeline.md). The EasyVFX result is the better evidenced (Studio screenshots).
- Official: for smooth alpha gradients set `MeshPart.Transparency` to at least 0.02; 0 is for hard cut-outs. [FULL] — [Surface appearance](https://github.com/Roblox/creator-docs/blob/main/content/en-us/art/modeling/surface-appearance.md)
- Another route: keep the mesh transparent and put Texture objects in it, then animate a spritesheet by offset. [EXCERPT] — [Crescent Sword Slash Effect](https://devforum.roblox.com/t/crecent-sword-slash-effect/1113871)

**Mesh flipbook**
- Not a native Roblox feature. A community pack swaps a sequence of textures on a mesh. [EXCERPT] — [Open-Source Mesh Flipbook Pack](https://devforum.roblox.com/t/open-source-mesh-flipbook-pack/3635032)
- EasyVFX variant: one MeshPart per frame, each with its own SurfaceAppearance; show one at a time. Its slash uses 8 frames over 0.3 s. One heavier effect used 520 frame parts, so the cost is real. [FULL] — [meshgen.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/meshgen.md)
- Preload the frames or the first loop flickers. [FULL] — [uv_scrolling_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/uv_scrolling_guide.md)

**ForceField and Neon**
- The `ForceField` material needs a MeshPart with UVs covering most of 0–1 and a `TextureID` with a wide black-to-white range. [FULL] — [Material enum](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/enums/Material.yaml)
- Neon should stay thin or it becomes a flat blob. [FULL] — [mesh_animation_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/mesh_animation_guide.md)

#### Recipes (starting values)

Willikk values: [Effects folder](https://github.com/Willikk/Roblox/tree/main/skills/roblox-mesh-vfx/src/shared/VFX/Effects). EasyVFX values: [Presets.luau](https://github.com/VuxSussy/EasyVFX/blob/main/src/Plugin/Shared/Presets.luau) and [runtime](https://github.com/VuxSussy/EasyVFX/blob/main/src/Plugin/Runtime/EasyVFX.luau). All [FULL].

| Effect | Construction | Values |
|---|---|---|
| **Slash crescent, mesh** | Coloured crescent mesh plus thinner white core at 0.94 scale, 15 ms later | Life 0.26 + 0.05 x power s; yaw -38° to +22° (outQuart); width 0.72 to 1.12; thickness 0.12 to 1 in first 14%, then to 0.3; fade from 40% |
| **Slash crescent, beams** | Arc of Beams; head leads, tail wipes | Radius 5, sweep 165°; head finishes at 32% of life; core width 42% of body. EasyVFX: Arc 170, Width 2, 0.4 s |
| **Shockwave** | 1 to 4 rings on the ground, aligned to a raycast normal | Radius 9 studs x scale; 0.55 s; 0.07 s between rings; diameter 15% to 100% (outExpo); height 1.6 to 0.12; fade after 25% |
| **Shockwave, no assets** | 4 curved Beams per ring plus flat ForceField cylinder | Ring 0.5 s, disc 0.4 s |
| **Wind ring / vortex** | Tilted disc of tapered beam arcs at different speeds, second fainter layer, thin slivers | 8 arcs x 3 strands, radii 2 to 7, arcs 110–240°, spin 460°, tilt (12,0,-8), 1.1 s; second layer 5 arcs, transparency 0.5 |
| **Tornado / spiral** | Helical ribbons, tapered at both ends, plus ground ring | 3 strands, 2.5 turns, height 14, radius 1 to 5, width 0.7, spin 300°, 1 s, replayed every 0.35 s |
| **Charge-up** | Spiral and needles converging to a growing orb | Spiral radius 4 to 0.3, spin -240°, 0.9 s; 14 needles from 9 to 0.4 studs; orb 0.3 to 2.2 |
| **Beam / energy blast** | Tunnel of rings along the axis | 7 rings, 0.04 s stagger, 4 studs apart, radius 0.5 to 4, 0.5 s |
| **Impact burst** | Sparks, Neon ball, PointLight, white Highlight on victim, hitstop, camera | Sparks 10 + 8 x power; ball 0.14 s, size 1.6 + 0.9 x power; light Brightness 6, Range 14; Highlight FillTransparency 0.15 to 1 in 0.18 s |
| **Sparks** | `VelocityParallel` + `Squash` | Life 0.35–0.7, Drag 5, Acceleration (0,-25,0), Squash -2.5, Size 0.22 to 0, LightEmission 1, Brightness 2, Spread 180 |
| **Crater ring** | Rocks raycast to the ground, copying material and colour | 8 + 4 x power rocks, radius 6; tilt 22–48°; rise 0.14 s (outBack), hold 3.2–4.2 s, sink 0.8 s |
| **Flying debris** | Willikk: unanchored parts. EasyVFX: hand-computed ballistics, no physics | Willikk: 38–62 studs/s in a 38° cone, 2.4 s. EasyVFX: gravity 70, force 40, shrink in last 25% |
| **Lightning** | Zig-zag Beams, `Segments = 1`, reshaped repeatedly, white core | 10 segments, jitter 3, width 0.7, core 35%, reshape every 0.05 s, 0.4 s; drop from Y=40; plus ring, needles, light Brightness 10 Range 40 |
| **Aura** | Rising needles, glow particles, PointLight | 5 needles per 0.35 s; glow Rate 25, life 0.5–0.9, upward acceleration 14; light 2 / 12 |
| **Energy sphere** | Neon ball, radiating needles, large soft glow locked to part, light | Neon transparency 0.1; glow size 5, Rate 8, `LockedToPart`, transparency 1, 0.6, 1 |
| **Weapon trail** | Two attachments on the blade, only during active frames | Lifetime 0.1–0.2 s, WidthScale to 0, LightEmission 1. [FULL] — [particles_beams_trails.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/particles_beams_trails.md) |

**Curving Beams into arcs**
- A Beam is a cubic Bézier: P1 lies `CurveSize0` along +X of Attachment0, P2 lies `CurveSize1` along -X of Attachment1. [FULL] — [Beams](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/beams.md)
- For an arc of angle θ and radius r: `CurveSize = 4/3 * tan(θ/4) * r`. Per-piece arcs up to 90° give under 0.03% radius error. [FULL] — [particles_beams_trails.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/particles_beams_trails.md)
- Prefer one beam per continuous stroke (up to about 200°). In chains, `FaceCamera = true` leaves notches at joints; use shared attachments oriented to the camera and slice the gradient along the chain. [FULL] — [sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- `Segments` defaults to 10 and must be at least the number of colour/transparency keypoints minus 1. [FULL] — [Beam reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/Beam.yaml)

```lua
-- Sketch (untested): 4-beam ring from the cited formula. Attachments share one holder part.
local function setRing(atts: {Attachment}, beams: {Beam}, r: number, width: number)
	local step = math.pi / 2
	local k = 4 / 3 * math.tan(step / 4) * r            -- about 0.5523 * r
	for i = 1, 4 do
		local a = (i - 1) * step
		local p = Vector3.new(math.cos(a) * r, 0, math.sin(a) * r)
		local tangent = Vector3.new(-math.sin(a), 0, math.cos(a))
		-- X = tangent (curve axis), Y = up
		atts[i].CFrame = CFrame.fromMatrix(p, tangent, Vector3.yAxis)
		beams[i].CurveSize0, beams[i].CurveSize1 = k, k
		beams[i].Width0, beams[i].Width1 = width, width
	end
end
-- beams[i].Attachment0 = atts[i]; beams[i].Attachment1 = atts[i % 4 + 1]
-- width axis follows attachment Y (EasyVFX); rotate the frames for a flat ring
```

### Inferences
- [INFERENCE] For a painted anime slash: mesh crescent + SurfaceAppearance frames (or transparent mesh + Decal/Texture sheet) + white core mesh + VelocityParallel sparks. For a first prototype: Beam arcs, no uploads needed.
- [INFERENCE] For a large solid tornado, 2 or 3 nested cone meshes with scrolling textures at different speeds is a plausible alternative to beams; no source read documents it.

### Gaps
- No verified statement of how Blox Fruits builds any effect. A targeted search returned only general threads.
- Whether `Decal.UVOffset` follows mesh UVs on a MeshPart, and when it shipped, is unconfirmed: needs a two-minute Studio test.

## 2. How are textures made, and what makes an effect look stylised rather than flat?

### Takeaway
Make white textures with the shape in alpha, tint them in Roblox, and build in value contrast: hot white core, coloured body, frayed dissolving tail. Fast-in timing and hard silhouettes matter more than texture resolution.

### Cited Findings

**Making textures**
- EasyVFX's Blender pack renders shader nodes (noise, Voronoi, gradients) with Cycles on a plane under an orthographic camera, transparent film, "Standard" view transform. [FULL] — [make_vfx_pack.py](https://github.com/VuxSussy/EasyVFX/blob/main/blender/make_vfx_pack.py)
- Its slash formula: width envelope sharp at both ends; long stretched noise as fibres; hot thin rim on the outer edge; per-strand lengths; a noise threshold that rises toward the tail and over time to dissolve. [FULL] — [make_vfx_pack.py](https://github.com/VuxSussy/EasyVFX/blob/main/blender/make_vfx_pack.py)
- DevForum Blender-only slash: Simple Deform mesh, Voronoi + gradient, animated colour ramp, PNG frames on black, packed as a 4x4 OneShot flipbook. [EXCERPT] — [Animated Slash Effects with only Blender](https://devforum.roblox.com/t/how-to-make-animated-slash-effects-with-only-blender/1794034)
- "Animated Slashes 2.0": texture, slash mesh, Blender animation, export, simple script; tools Blender, Studio, Ibis Paint. Commenters find it easier to rotate but heavier than particles. [EXCERPT] — [Animated Slashes 2.0](https://devforum.roblox.com/t/how-to-make-animated-slashes-20/1880010)
- 2D route: Polar Coordinates in GIMP bends a straight streak into a crescent. [EXCERPT] — [Crescent Sword Slash Effect](https://devforum.roblox.com/t/crecent-sword-slash-effect/1113871). After Effects has the same Rect-to-Polar operation. [EXCERPT] — [School of Motion](https://www.schoolofmotion.com/blog/polar-coordinates-after-effects)
- An After Effects slash tutorial for Roblox exists; I could not read it. [EXCERPT, title only] — [After Effects: Slash VFX Tutorial](https://devforum.roblox.com/t/after-effects-slash-vfx-tutorial/3894233)

**Texture rules**
- PNG with transparent background; for grayscale without alpha set `LightEmission = 1` to hide dark areas. Leave spacing between flipbook frames. [FULL] — [Particle emitters](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/particle-emitters.md)
- Transparent pixels with black RGB create dirty dark rims; fill RGB with white or the edge colour. [FULL] — [sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- A 4x4 sheet at 1024 leaves 256 px per frame: use 2x2 or a single image for large, slow effects. [FULL] — [sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- **Resolution conflict:** the texture specification page says both "supports up to 4096x4096" and, elsewhere, a 1024x1024 maximum for texture maps. [FULL] — [Texture specifications](https://github.com/Roblox/creator-docs/blob/main/content/en-us/art/modeling/texture-specifications.md). EasyVFX assumes 1024. Designing at 1024 is safe.

**What makes it stylised**
- White-hot core plus coloured rim instead of one flat colour; `LightEmission = 1`, `LightInfluence = 0`, Brightness > 1 plus Bloom. [FULL] — [sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- Flat versions lacked: varied strands, frayed tail and ragged inner edge, hot outer edge, white-to-main-to-second colour in about 0.35 s, and stars scattered along the arc. [FULL] — [EasyVFX README](https://github.com/VuxSussy/EasyVFX/blob/main/README.md)
- Additive blending cannot make black. Dark effects need a normally blended body (`LightEmission = 0`) under a thin additive edge. [FULL] — [dark-fantasy-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/dark-fantasy-vfx.md)
- Layer roles: core (2–6 frames), glint, glow, base silhouette, volume, dark, shards, dust, debris, ground. 3 to 6 layers for a short hit. Each role leaves differently: core cuts, shards shrink, base dissolves over at least 0.12 s, smoke disperses over 0.4–2 s. [FULL] — [vfx-grammar.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/vfx-grammar.md)
- Never scale uniformly; offset layers by 15–70 ms. [FULL] — [mesh_animation_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/mesh_animation_guide.md)
- Secondary layers must end before the main one, or they steal focus. [FULL] — [impact.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/impact.md)

### Inferences
- [INFERENCE] White-with-alpha textures suit an elemental game well: one sheet serves fire, ice, dark and light by recolouring.

### Gaps
- Photoshop workflows for Roblox slashes: no readable detailed source found.

## 3. What is the pipeline and the "impact" toolkit?

### Takeaway
Blender (FBX) to Import 3D to hidden template to client-side playback from a single time value. Tweens are fine for simple cases; one shared per-frame loop is better for multi-phase effects and hitstop.

### Cited Findings

**Blender to Roblox**
- FBX is Roblox's recommended export. [FULL] — [Export requirements](https://github.com/Roblox/creator-docs/blob/main/content/en-us/art/modeling/export-requirements.md). Meshes are capped at 20,000 triangles. [FULL] — [Specifications](https://github.com/Roblox/creator-docs/blob/main/content/en-us/art/modeling/specifications.md)
- Suggested FBX axes: Forward -Z, Up Y, transforms applied. Crescent: 32–64 segments along, 1–2 across; under 1,000 triangles; origin at arc centre. U along the arc, V across the width. [FULL] — [blender_pipeline.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/blender_pipeline.md)
- Template: Anchored; CanCollide, CanTouch, CanQuery, CastShadow off; DoubleSided for domes and rings. [FULL] — [blender_pipeline.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/blender_pipeline.md)
- **Conflict:** both community repos treat `DoubleSided` as not settable at runtime, but the current reference lists no write restriction. [FULL] — [meshgen.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/meshgen.md); [MeshPart reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/MeshPart.yaml). Set it in Studio to be safe.
- SpecialMesh remains supported and not deprecated. `Offset` and `Scale` tween "relatively inexpensively" since collisions are not recomputed; `VertexColor` is a Vector3 tint. [FULL] — [DataModelMesh reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/DataModelMesh.yaml)
- Texture offset reportedly does not work with SpecialMesh. [EXCERPT] — [Texture Offsets 2019](https://devforum.roblox.com/t/texture-offsets-2019/314381)

**Tween or per-frame**
- Single normalised `t` split into overlapping phases: one function owns the look and the whole effect can freeze during hitstop. [FULL] — [mesh_animation_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/mesh_animation_guide.md)
- Tweening `MeshPart.Transparency` does not fade child Decals, Beams or emitters; fade each. [FULL] — [mesh_animation_guide.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/mesh_animation_guide.md)

```lua
-- Sketch (untested): two-phase client-side mesh slash, using the cited values
local RunService = game:GetService("RunService")
local function outExpo(x) return x >= 1 and 1 or 1 - 2 ^ (-10 * x) end
local function phase(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end

local function playSlash(part: BasePart, frame: CFrame, base: Vector3, life: number, done: () -> ())
	local t0, conn = os.clock(), nil
	conn = RunService.PreRender:Connect(function()
		local t = math.min((os.clock() - t0) / life, 1)
		local grow = 0.72 + 0.40 * outExpo(t)
		local fade = phase(t, 0.40, 1) ^ 2
		local thick = (0.12 + 0.88 * outExpo(phase(t, 0, 0.14))) * (1 - 0.7 * phase(t, 0.35, 1) ^ 2)
		part.Size = Vector3.new(base.X * grow, base.Y * thick, base.Z * grow)
		part.CFrame = frame * CFrame.Angles(0, math.rad(-38 + 60 * (1 - (1 - t) ^ 4)), 0)
		part.Transparency = math.max(0.02, fade)      -- 0.02: smooth alpha with SurfaceAppearance
		if t >= 1 then conn:Disconnect(); done() end  -- return to pool
	end)
end
-- In production, use one shared loop rather than one connection per effect.
```

**Particles**
- `Emit(n)` emits instantly. [FULL] — [ParticleEmitter reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/ParticleEmitter.yaml)
- Keep `Enabled = false`, position the holder, then Emit. Do not recolour an emitter while its previous burst is alive. [FULL] — [particles_beams_trails.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/particles_beams_trails.md)
- Default trap: `LightInfluence` is 1 when inserted in Studio but 0 via `Instance.new`. [FULL] — [ParticleEmitter reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/ParticleEmitter.yaml)
- Sphere and Cylinder emitter shapes work only on a BasePart, not an Attachment. [FULL] — [Particle emitters](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/particle-emitters.md)

**Impact toolkit**

| Tool | Values |
|---|---|
| Hitstop | Light 0.04–0.06 s; heavy 0.08–0.12; parry 0.12–0.16; blocked about 0.035. Freeze *all* tracks of attacker and victim, restore original speeds. [FULL] — [hitstop_and_camera.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/hitstop_and_camera.md) |
| Camera shake | Shake = trauma²; jab 0.08–0.12, heavy 0.25–0.35, slam 0.4–0.6, ultimate 0.8. [FULL] — same page. Max 2.2° pitch/yaw, 3.5° roll, noise frequency 16, decay 1.3/s. [FULL] — [CameraShaker.luau](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/src/shared/VFX/CameraShaker.luau) |
| Shake presets | Bump (2.5, 4, 0.1, 0.75); Explosion (5, 10, 0, 1.5) = magnitude, roughness, fade-in, fade-out. [FULL] — [RbxCameraShaker presets](https://github.com/Sleitnick/RbxCameraShaker/blob/master/src/CameraShaker/CameraShakePresets.lua) |
| Shake feel | Full strength on first frame, fast decay = impact; long even noise = earthquake. [FULL] — [impact.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/impact.md) |
| FOV punch | Attacker -(1.5 + power)° on a spring. [FULL] — [ImpactBurst.luau](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/src/shared/VFX/Effects/ImpactBurst.luau). EasyVFX default -6° over 0.25 s. [FULL] — [runtime](https://github.com/VuxSussy/EasyVFX/blob/main/src/Plugin/Runtime/EasyVFX.luau) |
| Impact frame | ColorCorrection on the camera for 0.12 s (hold 60%, snap back). Flash: Brightness 0.25, Contrast 0.3, Saturation 0.2. Mono: 0.1, 1.2, -1. Invert: 0, -2, -1. Never stack. Optional speed-line ImageLabel. [FULL] — [runtime](https://github.com/VuxSussy/EasyVFX/blob/main/src/Plugin/Runtime/EasyVFX.luau) |
| Silhouette frame | Highlight in the colour opposite the correction's tint. [EXCERPT] — [In-game silhouette effect](https://devforum.roblox.com/t/in-game-silhouette-effect/2997599) |

- Scope feedback: strong shake for the victim, light for the attacker, bystanders only for slams; honour `GuiService.ReducedMotionEnabled`. [FULL] — [hitstop_and_camera.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/hitstop_and_camera.md)

### Inferences
- [INFERENCE] Full-screen invert/flash frames can trouble photosensitive players: limit them to finishers and offer an off switch.

### Gaps
- No open source confirms which impact values Blox Fruits uses; they should be measured from gameplay video.

## 4. What architecture, and what performance and mobile limits?

### Takeaway
The server decides hits and sends a tiny message; every client draws the effect locally from pooled parts. Main costs are transparent overdraw, unbatched draw calls and texture memory.

### Cited Findings

**Client and server**
- Official: the server only needs an effect's location to determine the outcome while clients create visuals locally; tween on clients. Server tweens replicate every frame and look jittery. [FULL] — [Improve performance](https://github.com/Roblox/creator-docs/blob/main/content/en-us/performance-optimization/improve.md)
- `UnreliableRemoteEvent` is documented as best for ephemeral effects. No ordering or resend; payloads over 1,000 bytes are dropped; about 500 requests/s per client, shared across remotes of the same type. [FULL] — [UnreliableRemoteEvent reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/UnreliableRemoteEvent.yaml)
- Working flow: attacker plays the slash immediately; sends *intent*, never a trusted position; server validates types, NaN, cooldown, recomputes the frame and detects hits; broadcasts to others excluding the attacker; everyone receives the confirmed impact. A shared seed makes craters identical. Default interest radius 500 studs. Reliable delivery for telegraphs and ultimates. [FULL] — [architecture.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/architecture.md)

**Animation markers**
- Add event markers in the Animation Editor, then `track:GetMarkerReachedSignal("Name"):Connect(function(param) ... end)`; the parameter string can carry settings. [FULL] — [Animation events](https://github.com/Roblox/creator-docs/blob/main/content/en-us/animation/events.md)

```lua
-- Sketch (untested)
track:GetMarkerReachedSignal("SlashStart"):Connect(function() trail.Enabled = true; playLocalSlash() end)
track:GetMarkerReachedSignal("SlashEnd"):Connect(function() trail.Enabled = false end)
```

**Hard limits (official)**

| Item | Limit |
|---|---|
| Particle rate per emitter | 400/s, **100/s on mobile**. [FULL] — [Particle emitters](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/particle-emitters.md) |
| Particle lifetime | 20 s. [FULL] — same page |
| Flipbooks | Clients **automatically deactivate** them when low on memory; reuse sheets. [FULL] — same page |
| Highlights | **255** simultaneous per client; extras silently ignored; disabled ones still count; first one costs up to 1 ms GPU on mobile. [FULL] — [Highlighting](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/highlighting.md) |

- The often-quoted limit of 31 Highlights is outdated; Willikk still states it. [FULL for 255; EXCERPT for the change] — [Lights, Camera, More Highlights](https://devforum.roblox.com/t/lights-camera-more-highlights/4061534)
- Decals, textures and particles do not batch well; changing ParticleEmitter properties can be dramatic for performance; layered transparency causes overdraw. [FULL] — [Improve performance](https://github.com/Roblox/creator-docs/blob/main/content/en-us/performance-optimization/improve.md)
- Changing a Highlight's properties is cheap; adding or removing one can cause a spike. Reuse them. [FULL] — [Highlighting](https://github.com/Roblox/creator-docs/blob/main/content/en-us/effects/highlighting.md)
- EasyVFX observed that at the lowest graphics level `Rate` emission disappears while `Emit` bursts still draw. One project's observation. [FULL] — [sharp-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/sharp-vfx.md)
- Rule-of-thumb phone budget, self-described as needing measurement: about 150 animated parts, 1,500 particles, 60 beams/trails. [FULL] — [performance.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/performance.md)
- Pool parts by parking them far away; one shared loop; batch moves with `BulkMoveTo`; preload; cull by distance; scale counts by quality. [FULL] — [performance.md](https://github.com/Willikk/Roblox/blob/main/skills/roblox-mesh-vfx/references/performance.md)

**Deprecated or superseded**

| Old | Use now |
|---|---|
| `RunService.RenderStepped` | `PreRender`. [FULL] — [RunService reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/RunService.yaml) |
| `RunService.Stepped` | `PreSimulation`. [FULL] — same page |
| `Decal.Texture` family | `ColorMapContent`. [FULL] — [Decal reference](https://github.com/Roblox/creator-docs/blob/main/content/en-us/reference/engine/classes/Decal.yaml) |
| `Decal.Shiny`, `Decal.Specular` | Non-functional, drop. [FULL] — same page |

- `RenderStepped` is "superseded", not removed.

### Inferences
- [INFERENCE] Slash meshes sharing one mesh and texture are friendlier to batching than many unique decals, but transparent layers still cost overdraw. Test with several players casting on a low-end phone.

### Gaps
- No official total for live particles, beams or trails per scene.

## 5. Which free, openly licensed resources exist, under what licence?

### Takeaway
Enough MIT code exists to cover slashes, craters, shake, pooling and hitboxes. Several popular DevForum modules have no licence I could confirm, so treat them as "learn, don't ship" until checked.

### Cited Findings

**Licence file verified in the repository [FULL]**

| Resource | Use | Licence |
|---|---|---|
| [EasyVFX](https://github.com/VuxSussy/EasyVFX) | Plugin + runtime, 45 effects, Blender texture generator, Eclipse Animator bridge | MIT; bundles a CC0 texture library (327 textures per its README) |
| [Sleitnick/RbxCameraShaker](https://github.com/Sleitnick/RbxCameraShaker) | Shake | MIT; last commit 2019 |
| [Sleitnick/RbxUtil](https://github.com/Sleitnick/RbxUtil) | `shake`, `trove`, `net` and others; active (Nov 2026) | MIT-style text |
| [Pyseph/ObjectCache](https://github.com/Pyseph/ObjectCache) | Part pooling | MIT |
| [raycastHitboxRbxl](https://github.com/Swordphin/raycastHitboxRbxl) | Melee hitboxes; last commit 2021 | MIT |
| [TheTryph/rblx-vfx](https://github.com/TheTryph/rblx-vfx) | Small VFX helper; contents not studied | MIT |
| [1Axen/blink](https://github.com/1Axen/blink), [ByteNet](https://github.com/ffrostflame/ByteNet) | Compact networking | MIT; MIT-style text |

**Licence stated, no licence file**
- [Willikk/Roblox](https://github.com/Willikk/Roblox): README says MIT, but the clone contains no LICENSE file. Slash, Shockwave, CraterRocks, GroundSlam, ImpactBurst, Hitstop. [FULL]
- [@rbxts/lightning-beams](https://www.npmjs.com/package/@rbxts/lightning-beams): npm metadata says MIT for the TypeScript package; original module's licence not verified. [FULL, npm metadata]

**Licence not confirmed [EXCERPT]**
- [Rock Module V1.0](https://devforum.roblox.com/t/rock-module-v10-craters-explosions-and-more-effects/3041562): craters, explosions
- [Battlegrounds crater module](https://devforum.roblox.com/t/battlegrounds-crater-module/3370194): raycast + PartCache
- [Mesh Flipbook Pack](https://devforum.roblox.com/t/open-source-mesh-flipbook-pack/3635032): titled "open-source"
- [Impactframe Module](https://devforum.roblox.com/t/open-source-impactframe-module/2963136): ColorCorrection + optional Highlight
- [EasyBolt](https://devforum.roblox.com/t/easybolt-open-sourced-lightning-module/4031087): lightning
- [VortexFX](https://devforum.roblox.com/t/vortexfx-v106-a-3d-particle-system-for-all-your-3d-particle-needs/3131414): 3D/mesh particles
- [GG Camera Shake](https://devforum.roblox.com/t/gg-camera-shake-screenshake-that-doesnt-suck/4731267): post reportedly says MIT

**Textures**
- Kenney Particle Pack (80 sprites), reported as CC0. [FULL in EasyVFX's note, not checked at origin] — [dark-fantasy-vfx.md](https://github.com/VuxSussy/EasyVFX/blob/main/docs/dark-fantasy-vfx.md)

**Studio plugins**
- [Jad's Emit Plugin](https://devforum.roblox.com/t/dear-vfx-makers-i-present-to-you-jads-emit-plugin/1986838) and [VFX Editor](https://devforum.roblox.com/t/vfx-editor-all-your-vfx-needs-in-one/3103467) are cited by EasyVFX for the `EmitCount` / `EmitDelay` / `EmitDuration` attribute convention. [FULL for the citation] — [EasyVFX README](https://github.com/VuxSussy/EasyVFX/blob/main/README.md)

### Inferences
- [INFERENCE] Suggested build order: (1) client/server flow and pool; (2) Beam slash, ring, sparks; (3) crater + debris; (4) hitstop, shake, impact frame; (5) replace beams with textured Blender meshes; (6) phone test.
- [INFERENCE] "Open source" in a forum title is not a licence. Ask the author or rewrite the technique.

### Gaps
- Current licence of PartCache (original), DevForum rock modules, VortexFX and EasyBolt: unverified.
