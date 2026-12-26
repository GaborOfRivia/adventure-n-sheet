# Portal art asset contract

Use original or appropriately licensed GLB assets. Keep license and attribution with each asset. Configure VITE_PORTAL_MODEL_URL, VITE_WIZARD_MODEL_URL and VITE_PORTAL_ENVIRONMENT_URL at build time. Models use Y-up, meters, front toward +Z. Portal origin at floor center, opening centered at y=1.95, width 2.7 and height 3.8. Wizard origin at feet, height approximately 2.4, first animation idle. Environment origin at floor center. Use PBR base color, roughness and normal maps; avoid baked directional highlights. Target mobile-friendly texture sizes and mesh complexity. The portal preview workflow generates portal, woodland and wizard GLBs and copies them into public/assets/portal/ before building. The default runtime URLs are /assets/portal/portal.glb, /assets/portal/forest.glb and /assets/portal/wizard.glb. The generated runtime GLBs from CI run 51866098541 are also committed under public/assets/portal/ so normal hosted builds and editor previews include the detailed scene without running Blender. After updating Blender sources, regenerate and commit the corresponding runtime GLBs. CI validates GLB headers and size budgets and compares the built public assets with their source files. Procedural meshes remain the fallback for genuine loading or rendering errors.

## Woodland and wizard art pass

The woodland generator now exports baked base-color/normal maps, UV-mapped bark and terrain, curved foliage batches and background trees. The wizard has packed textile maps, a layered mantle and refined beard/staff detail. Runtime models remain separate, with a 12 MiB woodland and 4 MiB wizard size budget. Use `blender --background --python assets/blender/generate_portal.py -- --forest-only --runtime-only` for a woodland-only export and `blender --background --python assets/blender/generate_wizard.py -- --runtime-only` for a wizard-only export. The normal portal preview continues to generate all artwork from the same sources.

[Local Blender art-pass render](portal-woodland-preview.png) (actual committed GLBs rendered with offline area lighting; not a screenshot of the live browser).

## Mobile render quality

The canvas starts at up to 1.5× native pixel scale on coarse-pointer devices, with a 1.9× cap (2× desktop). A sustained slow frame window steps down; two fast windows are required to increase resolution. Sampling pauses during model loading, portal transitions and hidden tabs. Renderer and postprocessing ratios stay synchronized. Mobile shadow maps refresh at a lower rate while the forest is static. A softer warm character fill and slightly higher exposure improve robe readability while retaining the cool woodland atmosphere.

## Wizard casting character

The original stylized character uses an articulated Blender object hierarchy and synchronized 4.5-second glTF joint curves for torso, neck, shoulders, elbows and wrists. The wizard is oriented toward the gateway by its world position, and the animated `SpellFocus` node anchors the staff light and magical bolt. Closed-portal attempts charge, travel and visibly fizzle; the authentication state remains the only input that opens the portal surface. Reduced-motion mode uses a still pose and disables the transient effects. This is a jointed prop/character rig, not a fully skinned facial or cloth simulation.

[Character casting pose](wizard-casting-pose.png) and [portal composition render](wizard-portal-cast-preview.png) show the actual posed source artwork with offline lighting; the moving magical pulse is rendered in the web scene.

## Wizard face, hands and dialogue

The character's nose, cheekbones, brow and recessed eye sockets are built into a continuous head surface, and the beard has a shaped underlying mesh with fine strands. The enlarged casting palm has a separately readable set of fingers and thumb; the staff grip wraps fingers around the actual shaft. Dialogue is projected from the exported head-relative `SpeechAnchor` node into the 2D viewport, clamped within the scene, with the pointer directed at the head. No wizard dialogue appears inside the login card.

[Face and hand preview](wizard-face-hands-preview.png) shows the generated model with offline studio lighting, not the live browser scene.

## Reference-guided wizard redesign

The supplied character reference (`assets/blender/references/wizard.jpg`) is used as a UV-projection source for aged facial detail and silver beard colour on the sculpted head and beard. It is not a flat replacement for the model. The real three-dimensional geometry includes a wider patched hat with stitches and feathers, layered indigo/moss/wine clothing, chestnut mantle, worn boots, broad cuffs, flat belts and straps, astrolabe embroidery, potion flasks, books, scrolls, keys and an intertwined staff with a faceted amethyst and orbital bronze rings. The model still uses an articulated prop/character rig, not a fully skinned lifelike human rig. The original eight casting rotations and both named runtime anchors are retained. The reference JPEG is supplied by the project owner and is included to make source regeneration reproducible; the texture uses reference lighting, so facial detail is an approximation rather than physically neutral scanned skin.

[Reference-guided Blender preview](wizard-reference-guided-preview.png) depicts the actual generated model with offline studio lighting; the live scene has its own dark forest lighting.

## Natural gesture and material pass

The sculpted hands are unified voxel-remeshed palm/finger surfaces with knuckles, distinct nails and restrained palm creases. The longer beard follows an asymmetric surface profile with individual surface-following waves and loose tapered curls. Hand-sewn patches, running stitches, irregular drape and packed aged-wool textures break up the robe's uniform appearance. Repeated static ornament meshes are batched by joint and material; the character retains its mobile asset budget.

The wizard alternates three 4.5-second cast/recover gestures on one 13.5-second timeline, with different torso shifts, head tilts, wrist arcs and recovery beats. All eight synchronized animation channels remain and the staff pulse uses the unchanged charge/flight/fizzle timings. The browser detects the number of cycles from the loaded asset and supports legacy one-cycle models. Reduced motion still uses a stable pose. Login opening remains tied solely to authentication. [Blender gesture preview](wizard-natural-gesture-preview.png) is an offline render, not a live-browser screenshot.

[Three authored casting poses](wizard-gesture-variants.png) compares the exported timeline at the same moment of each attempt (frames 50, 185 and 320).

## Coherent friendly face pass

The reference-image projection proved visually uncanny on the stylized character. The photo is kept as a design reference only, not loaded by the current generator or embedded as a face/beard albedo. A new warm, hand-painted procedural skin pigment, shaped cheeks and integrated rounded nose, real dimensional hazel eyes with sculpted lids, relaxed brows, thin bronze spectacles and a subtle closed smile replace the photographed facial features. Matte silver hair is modelled in soft, broad curls with attached beard relief, and the original hair pigment map is authored procedurally. The head and the rest of the model now use one cohesive stylized art direction. The hands, three gestures and named anchors from the prior pass remain unchanged.

[Current friendly character preview](wizard-friendly-face-preview.png) depicts the actual generated model with offline studio lighting.
