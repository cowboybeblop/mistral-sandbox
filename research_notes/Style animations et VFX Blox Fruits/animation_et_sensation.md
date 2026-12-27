# Character animation, timing and combat feel (Blox Fruits)

Evidence labels used on every item:
- **[READ]** = source text read directly (only Roblox creator-docs, fetched from GitHub on 2026-12-27).
- **[EXCERPT]** = seen only in a search result summary or excerpt; the page was not opened. Fandom, bloxfruitswiki.org and bffr.fr were tried once each and are blocked in this session.
- **[INFERENCE]** / **[ESTIMATE]** = the researcher's own reasoning or a proposed starting value, not a Blox Fruits measurement.

No video was watched. **No frame timing here was measured in Blox Fruits.** Conversions assume 60 fps unless stated (1 frame = 16.7 ms).

## How do Blox Fruits moves behave (M1, holds, lag, cooldowns, stun, knockback, dashes, combos)?

### Takeaway
The M1 is a short chain (3 to 5 hits) whose last hit is special (big knockback, ground slam or aerial spike). Skills sit on cooldowns of roughly 7 to 17 s, stuns cluster around 0.5 to 1.2 s, and patch notes tune end lag in the 0.1 to 0.4 s range. No source found gives M1 startup or active frames.

### Cited Findings

**M1 chains**
- Kitsune: up to five slashes in a row; the final one slams down if the user is grounded and knocks the enemy downward if airborne. [EXCERPT] — [Fandom, Kitsune](https://blox-fruits.fandom.com/wiki/Kitsune)
- Kitsune base M1: 0.5 s cooldown, does not break Instinct. The excerpt does not say whether 0.5 s is per hit or per chain. The transformed M1 has slight knockback and a slight stun, which makes it a close-range chainer. [EXCERPT, merged from several pages] — [bloxfruitswiki.org, Kitsune](https://bloxfruitswiki.org/wiki/kitsune/), [Gamersberg, Kitsune](https://www.gamersberg.com/blox-fruits/wiki/fruits/kitsune)
- Control: the fourth click has high knockback; players are advised to click three times, then wait. [EXCERPT] — [Fandom, Control](https://blox-fruits.fandom.com/wiki/Control)
- Pain: the last (4th) M1 has very high knockback. [EXCERPT] — [Fandom, Pain](https://blox-fruits.fandom.com/wiki/Pain)
- Magnet: 3-hit M1 at stage 1, 4 hits at stage 2, high knockback. [EXCERPT] — [Fandom, Magnet](https://blox-fruits.fandom.com/wiki/Magnet)
- Dragon: three-scratch M1 with a short dash on each scratch. [EXCERPT] — [bloxfruitswiki.org, Dragon](https://bloxfruitswiki.org/wiki/dragon/)
- Dough: 1 s cooldown listed for the normal attack in the awakened moveset. [EXCERPT] — [Fandom, Dough](https://blox-fruits.fandom.com/wiki/Dough)

**Skill cooldowns, stun, mastery**

| Move | Documented figure | Source (all EXCERPT) |
|---|---|---|
| Kitsune X, Tails of Burning Agony | 12 s cooldown, ~0.65 s stun, mastery 50 | [Gamersberg](https://www.gamersberg.com/blox-fruits/wiki/fruits/kitsune); stun also on [bloxfruitswiki.org](https://bloxfruitswiki.org/wiki/kitsune/) |
| Dragon, Heatwave Cannon | 7.5 s cooldown | [bloxfruitswiki.org](https://bloxfruitswiki.org/wiki/dragon/) |
| Dragon, Infernal Pincer | 10 s cooldown | [bloxfruitswiki.org](https://bloxfruitswiki.org/wiki/dragon/) |
| Dough awakened, Piercing Clothesline | 17 s cooldown | [Fandom, Dough](https://blox-fruits.fandom.com/wiki/Dough) |
| Leopard skills | 9, 12 and 15 s cooldowns | [Fandom, Leopard](https://blox-fruits.fandom.com/wiki/Leopard) |
| Ice, one awakened move | 7 s cooldown | [bloxfruitswiki.org, Ice](https://bloxfruitswiki.org/wiki/ice/) |

- Dough's listed strength is an extremely long stun, long enough for Z and X to finish their cooldowns mid move. It received its awakening in Update 17.3. [EXCERPT] — [Fandom, Dough](https://blox-fruits.fandom.com/wiki/Dough)
- Hold-to-charge: one wiki says Kitsune's moves (except the V transformation) can be held for at most 12 s; no second source found. [EXCERPT] — [search result set incl. bloxfruitswiki.org, Kitsune](https://bloxfruitswiki.org/wiki/kitsune/) (exact page not identified by the excerpt)

**End lag and cast-time figures from the summer 2026 balance patch** (Update 29.6 / "Balance Patch 001"; release date given as 7 August 2026 by [bloxfruitswiki.org](https://bloxfruitswiki.org/wiki/updates/)) [EXCERPT]
- One move's end lag 0.4 -> 0.2 s; Ghost Z cast time -50% and stun 1 -> 1.2 s; the excerpt does not name the first move. — [Fandom, Update 29.6](https://blox-fruits.fandom.com/wiki/Updates/29.6)
- Death Step C (Vermillion Drill) end lag 0.25 -> 0.1 s, hitbox +15%. — [Gamersberg, Updates](https://www.gamersberg.com/blox-fruits/wiki/updates)
- One unnamed move's end lag 0.3 -> 0.15 s with range and hitbox +20%. — [bloxfruitswiki.org, Updates](https://bloxfruitswiki.org/wiki/updates/)
- Kabucha: Z stun 0.5 s (instead of a knock-up), X end lag 0.2 s. — [Fandom, Kabucha](https://blox-fruits.fandom.com/wiki/Kabucha?venotify=created)
- Sand X on-hit end lag -40%, C end lag -60% and V cast time -50%; Dough X end lag -20%, C stun +40%; Yeti Z wind-up -20%, held X cast time -20%, C end lag -60%. — [Nerdschalk](https://nerdschalk.com/blox-fruits-all-buffs-and-nerfs-in-the-summer-pvp-balance-patch/)
- Conflicts: Beebom, Nerdschalk and Gamersberg give different values for some of the same moves (Dough notably). — [Beebom](https://beebom.com/blox-fruits-balance-changes-and-patch-notes-for-summer-pvp-update/), [Gamersberg](https://www.gamersberg.com/blox-fruits/wiki/updates)

**Combo logic**
- Beginner structure: stun, extend, finish; the opener stops dashes for a moment (awakened Dough C is the example) and a fighting style such as Godhuman finishes. [EXCERPT] — [BloxDesk](https://getbloxdesk.com/blox-fruits/guides/pvp-combo-basics/)
- Instinct ("Ken") trick: activating Instinct between two moves, or during a multi-hit move, to dodge the rest. [EXCERPT] — [Fandom, PvP mechanics](https://blox-fruits.fandom.com/wiki/PvP_mechanics). It frees the defender from end lag slightly before the attacker; Godhuman Z and Sanguine Art Z are the well-known punishable moves. [EXCERPT] — [bffr.fr](https://bffr.fr/wiki/en/mecaniques/pvp-mechanics/)
- Superhuman Z is criticised because its knockback trajectory is inconsistent, which breaks follow-ups. [EXCERPT] — [PDZ's Skilled PvP Guide](https://blox-fruits.fandom.com/wiki/User_blog:PDZ_Plays/PDZ%27s_Skilled_PvP_Guide)

**Movement**
- Flash Step: 10 energy, 15 s cooldown; Human V2 doubles range and cuts the cooldown to 10 s. [EXCERPT] — [Gamersberg, Flash Step](https://www.gamersberg.com/blox-fruits/wiki/abilities/flash-step), [bffr.fr](https://bffr.fr/wiki/en/mecaniques/flash-step/)
- A forum user says unbuffed Flash Step covers the same distance as a dash. [EXCERPT, unconfirmed player claim] — [Fandom discussion](https://blox-fruits.fandom.com/f/t/Flash%20Step)

**Closest comparable game, The Strongest Battlegrounds (not Blox Fruits)**
- 4-hit M1, 3/3/4/4% damage, the last hit ragdolls; the 3rd hit stuns a bit longer so a move can be linked. [EXCERPT] — [TSB wiki, Basic Combat](https://the-strongest-battlegrounds-rblx.fandom.com/wiki/Basic_Combat), [Techniques](https://the-strongest-battlegrounds-rblx.fandom.com/wiki/Techniques)
- M1 startup 11 frames for one character (frame rate not stated). [EXCERPT, single guide] — [rblxguide](https://rblxguide.com/games/the-strongest-battlegrounds/updates/ragdoll-cancel-and-evasive)
- Whiffed M1 recovery 0.2 s. [EXCERPT, low-reliability guide] — [Seamou](https://seamou.studio/en/cam-nang-side-dash-combo-the-strongest-battlegrounds/)
- Forward/back dash 5 s cooldown; side dash 2 s. [EXCERPT; other pages differ] — [Basic Combat](https://the-strongest-battlegrounds-rblx.fandom.com/wiki/Basic_Combat), [rblxguide](https://rblxguide.com/games/the-strongest-battlegrounds/updates/ragdoll-cancel-and-evasive)

### Inferences
- [INFERENCE] The end-lag scale is short: patches move values between about 0.1 and 0.4 s, so a halving of 0.1 to 0.2 s is treated as a real buff. Recovery is a primary feel control.
- [INFERENCE] A combo links when `stun remaining at hit > end lag of move A + startup of move B`. With a 0.65 s stun and 0.2 s end lag, about 0.45 s is left for aim, travel and startup.
- [INFERENCE] The last M1 deserves its own animation in two versions (ground slam, air spike), as Kitsune does. Earlier hits must keep the target close.
- [INFERENCE] Dragon's dash on each scratch shows root motion is part of the M1, not only arm motion.

### Gaps
- No M1 startup, active or recovery frames for any Blox Fruits move; no default dash distance or cooldown; no knockback distance in studs.
- No reliable per-move data on minimum charge time or charge tiers, nor on how awakening alters timing beyond individual patch lines.
- No figures for fighting-style M1 hit counts (Godhuman, Electric Claw, etc.).
- The Fandom "Advanced Combat" page looks like a fan-made concept style. Its figures (x2.5 dash, 3 s cooldown, 0.2 s post-stun end lag) are deliberately not used.

## What do players say about how attacks feel?

### Takeaway
Direct player commentary on animation feel was almost absent from reachable sources. What exists concerns screen shake that lingers, visual load, punishable end lag, and knockback that breaks combos.

### Cited Findings
- A 2022 thread complains that screen shake lingers after some attacks and asks for a toggle; Quake is singled out. [EXCERPT] — [Fandom discussion](https://blox-fruits.fandom.com/f/p/4400000000000183559)
- Players reduce lag by turning off camera shake and ally VFX and enabling fast mode; one notes fast mode does not lighten particle-heavy attacks such as Dragon or Gas. [EXCERPT] — [Fandom discussion](https://blox-fruits.fandom.com/f/p/4400000000000493897)
- Dragon Talon is described as generally slower than most other fighting styles, and credited (fan-edited, unverified) with the highest M1 damage; Water Kung Fu is described as having very fast M1s. [EXCERPT, exact page not identified] — [Fandom, Dragon Talon](https://blox-fruits.fandom.com/wiki/Dragon_Talon), [Fandom, Fighting Styles](https://blox-fruits.fandom.com/wiki/Fighting_Styles)

### Inferences
- [INFERENCE] Shake should be short, scaled by distance and optional. A camera-shake toggle evidently now exists, since players mention turning it off.
- [INFERENCE] The slow/heavy versus fast/light contrast between styles is perceived and named by players, so each kit should have its own tempo.

### Gaps
- No Reddit, Discord or YouTube-comment evidence was found on fluidity, weight, readability or old versus reworked animations. Do not claim a player consensus.

## Which body-animation principles apply, and with what frame counts?

### Takeaway
The transferable recipe is strong hand-made poses, few in-betweens, slow wind-up and very fast strike, a held impact, then a body that settles in sequence. The only solid frame counts found concern hit-stop.

### Cited Findings

**Poses and in-betweens**
- Guilty Gear Xrd adopted Japanese "limited animation": fewer frames to look 2D. Full animation was tried and rejected as looking too 3D. [EXCERPT of talk summary] — [VideoHighlight summary](https://videohighlight.com/v/yhGjCzxJV3E); talk by the studio: [Arc System Works](https://www.arcsystemworks.com/guilty-gear-xrds-art-style-the-x-factor-between-2d-and-3d-talk-from-gdc-2015-is-now-available-online/)
- Each keyframe is hand posed with no interpolation between keys. [EXCERPT] — [Chinese write-up of the talk](https://www.chaojiit.com/home/article/detail/id/407367.html)

**Wind-up, strike, hold, overlap (Roblox DevForum peer advice, not official)** [EXCERPT, merged across threads]
- Pull back, pause briefly, then throw the punch in fewer frames; the charge-up must be slower than the punch-out. Hold the strike briefly at impact, or it feels weak; let the arm carry past the target before recoiling. Move the shoulder first and let the arm trail. Back and Elastic easing can add power. — [Combat Animation Lacks Power](https://devforum.roblox.com/t/combat-animation-lacks-power/1875328/3), [Impact of these anims](https://devforum.roblox.com/t/how-could-i-improve-on-the-impact-of-these-anims/1741255), [Feedback On Punch Animation](https://devforum.roblox.com/t/feedback-on-punch-animation/1755918), [Feedback on my punch animation](https://devforum.roblox.com/t/feedback-on-my-punch-animation/3177195)
- Anticipation is presented as a required step before a punch. [EXCERPT] — [Jespone's guide](https://devforum.roblox.com/t/jespones-guide-to-animations/225752)

**Hit-stop**
- Guilty Gear Strive: 11 frames at attack level 0 rising to 15 at level 4 (about 183 to 250 ms). Counter hits: Mid 21 frames, Large 31. [EXCERPT] — [Dustloop, GGST Frame Data](https://www.dustloop.com/w/GGST/Frame_Data)
- Smash Ultimate: INT((damage x 0.65 + 6) x multipliers); a 15% hit gives 15 frames; 30-frame cap from Brawl onward. [EXCERPT] — [Ruben_dal](https://x.com/Ruben_dal/status/1068700946455252992), [SmashWiki](https://www.ssbwiki.com/Hitlag)
- Generic action-game advice is much shorter: 2-4 frames light, 5-8 heavy. [EXCERPT, design blog, exact page not identified in the summary] — [mygamedesign.com](https://mygamedesign.com/how-do-you-make-melee-combat-feel-crunchy-and-satisfying/)
- Roblox blog advice: about 0.05 s, or 2-4 frames, with small shake, sound and particles. [EXCERPT, unvetted blogs] — [roblox-fight-script](https://roblox-fight-script.pages.dev/posts/roblox-fight-script/), [kitsblox](https://kitsblox.com/blog/how-to-make-roblox-fighting-game)
- Startup, active and recovery are the standard phases of an attack. [EXCERPT] — [Dustloop, Mechanics](https://www.dustloop.com/w/GGST/Mechanics)

### Inferences

**Proposed starting values [ESTIMATE: tune in game, not Blox Fruits data]**

| Phase (60 fps) | M1 hits 1-3 | M1 finisher | Quick skill | Heavy / charged skill |
|---|---|---|---|---|
| Anticipation | 4-6 f (65-100 ms) | 8-12 f (130-200 ms) | 8-12 f | 18-30 f (300-500 ms) or held loop |
| Strike (pose to pose) | 2-3 f | 2-4 f | 2-4 f | 3-5 f |
| Hit-stop on contact | 2-4 f | 5-8 f | 4-6 f | 7-12 f |
| Hold of impact pose | 3-5 f | 8-12 f | 6-10 f | 12-20 f |
| Settle / recovery | 6-9 f, cancellable by next M1 | 12-18 f | 9-15 f (0.15-0.25 s) | 15-24 f (0.25-0.4 s) |
| Total | about 0.3-0.45 s | about 0.6-0.9 s | about 0.5-0.8 s | about 0.9-1.5 s |

- The recovery row is anchored on the 0.1-0.4 s end-lag figures above; hit-stop sits between the Roblox-blog and fighting-game values. All other rows are judgement.
- Rules [INFERENCE]:
  1. Keep the ratio slow-fast-still: wind-up at least twice the strike, impact pose held longer than the strike.
  2. Make the wind-up pose the opposite of the strike (hips and chest twisted the other way, weight on the back foot). It must read in silhouette from behind, since the camera usually sits behind the player.
  3. Overlap: hips, then chest, then shoulder, then arm, then weapon, each 1-2 frames late. Head stays on the target.
  4. Overshoot the impact pose by a few degrees, then settle. Reserve Elastic for the settle, never the strike.
  5. Roblox limbs cannot be smeared by a normal joint animation: make the smear with an arc-shaped trail or mesh living 2-4 frames along the hand path.
  6. Vary rhythm across the chain (for example quick, quick, medium, pause, heavy) and alternate sides and planes.
  7. Freeze attacker and victim on the same frame; keep VFX and camera shake moving during the freeze. For area hits, freeze once per activation, not once per target.
  8. For long multi-hit skills, use small ticks on the body and save the large freeze for the last hit.
- Camera [ESTIMATE]: M1 shake at most 0.1 s and barely visible; finisher 0.15-0.25 s; ultimate 0.3-0.5 s with fast decay. FOV push of +5 to +10 degrees on a dash, returning in about 0.2 s. Provide an off switch.
- Dash [ESTIMATE]: 0.15-0.25 s, peak speed in the first third, strong forward lean, limbs trailing, one landing or skid pose.

### Gaps
- No credible source found for anticipation, smear or hold frame counts; an often-repeated "3 frames" figure remained unverified.
- Whether Blox Fruits uses hit-stop at all, and for how long, is undocumented in what was found.

## How are these animations authored, and which rig does Blox Fruits use?

### Takeaway
Roblox's own docs settle priorities, markers, easing and blending. The Blox Fruits rig is **not established** by any source found.

### Cited Findings

**Roblox engine facts [READ]**
- The editor timeline is in seconds:frames, 30 fps by default (0:15 = half a second); frame rate can be changed in the options menu. — [creator-docs, editor](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/animation/editor.md)
- Priorities, high to low: Action4, Action3, Action2, Action, Movement, Idle, Core. Higher priority overrides lower **per joint**; equal priority blends by weight. Default character animations run at Core. — [AnimationPriority](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/AnimationPriority.yaml)
- `Play`, `Stop` and `AdjustWeight` have a default fadeTime of about 0.1 s. `AdjustSpeed(0)` freezes a track. — [AnimationTrack](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/classes/AnimationTrack.yaml)
- Event markers carry a string parameter and are detected with `GetMarkerReachedSignal`. — [events](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/animation/events.md)
- Editor easings: Linear, Constant (snaps between keys), CubicV2, Elastic, Bounce; directions In, Out, InOut. — [editor](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/animation/editor.md)
- The old `Cubic` pose easing is deprecated because its direction is reversed between editor and runtime; use `CubicV2`. — [PoseEasingStyle](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/reference/engine/enums/PoseEasingStyle.yaml)
- A looping animation does not interpolate from last to first key: duplicate the first keys at the end. — [editor](https://raw.githubusercontent.com/Roblox/creator-docs/main/content/en-us/animation/editor.md)

**Tools and practice [EXCERPT]**
- Moon Animator accepts R6 and R15 rigs, and its animations can be moved into the Animation Editor. — [DevForum tutorial](https://devforum.roblox.com/t/how-to-convert-moon-animations-2024/3012501)
- DevForum advice: create the hitbox from an animation event at the exact moment of the swing; reset the combo index after a short idle time. — [Trying to make a very simple sword combat](https://devforum.roblox.com/t/trying-to-make-a-very-simple-sword-combat/2670701), [Help with hitboxes](https://devforum.roblox.com/t/help-with-hitboxes/888366), [Fast Paced Combat](https://devforum.roblox.com/t/fast-paced-combat/2944831) (attribution between threads not certain)

**Blox Fruits rig**
- The only page addressing it is a low-quality FAQ saying the character is "still R15", in ambiguous wording. [EXCERPT, weak] — [orbispatches](https://orbispatches.com/gaming-faq/what-does-r15-mean-in-roblox)

### Inferences
- [INFERENCE] At the 30 fps default, a 2-3 frame strike at 60 fps is only 1-1.5 editor frames. Set the timeline to 60 fps for combat.
- [INFERENCE] With a 0.1 s default fade, a 65-100 ms wind-up is blended away before it is seen. Use a fadeTime of about 0-0.05 s into an attack and 0.1-0.2 s out of it.
- [INFERENCE] One track per M1 hit, at Action or above, chained by index; finisher and skills one level higher; hit reactions at the highest level. Markers to place: `Hit`, `VFX`, `Sound`, `CancelOpen`, `End`.
- [INFERENCE] Easing per segment: wind-up CubicV2 Out; strike Linear or CubicV2 In; impact hold Constant; settle CubicV2 Out. For a drawn, stepped look, use Constant on selected keys only.
- [INFERENCE] R6 has six rigid body parts and gives punchy but simple poses; R15 adds elbows, knees, wrists and waist, so it needs more discipline to keep one clear line of action. To get a Blox Fruits-like bluntness on R15, keep elbows and knees nearly straight on impact poses and put the motion in the waist and shoulders.

### Gaps
- R6 or R15: unresolved. It can be settled in seconds from a clear in-game screenshot (visible elbow or knee bend = R15).
- No evidence of which animation tool the Blox Fruits team uses; do not state that it is Moon Animator.

## What hitbox size, range and visual size relationships are documented?

### Takeaway
Blox Fruits publishes percentage changes, not studs. There is no documented visual-to-hitbox ratio.

### Cited Findings
- Percentages from the summer 2026 patch: Spider V2 Z range +20% and hitbox +60%; Dough Z +15%, X +20%, C +25%; Yeti Z +15%, X range and hitbox +25%; Death Step Z range and hitbox +50%; awakened Dark one move +25%. [EXCERPT] — [Fandom, 29.6](https://blox-fruits.fandom.com/wiki/Updates/29.6), [Nerdschalk](https://nerdschalk.com/blox-fruits-all-buffs-and-nerfs-in-the-summer-pvp-balance-patch/), [freegametips](https://freegametips.com/blox-fruits-summer-pvp-update-fresh-balance-tweaks-complete-patch-notes/)
- DevForum developers' own M1 example: a 6 x 4 x 2.5 stud box in front of the character; a tutorial summary uses 4 x 6 x 4. [EXCERPT, other games] — [DevForum, hitbox script](https://devforum.roblox.com/t/how-would-i-make-my-hitbox-script-less-complicated/3011168), [readray tutorial summary](https://readray.ai/en/notes/674456)

### Inferences
- [ESTIMATE] M1 box about 5-6 wide, 5-6 high, 5-7 deep, centred 3-4 studs ahead; finisher +25-40%; area skills 12-25 stud radius; ultimates 30-50.
- [ESTIMATE] Match the bright, solid core of the effect to the hitbox (about 90-110%). Let only faint smoke, sparks and light spill beyond it, up to about 150%. An opaque shape that does not hit is what players will read as unfair.
- [INFERENCE] Repeated hitbox increases of 15-60% suggest generous hitboxes are the direction of travel; prefer a slightly generous M1 to a precise one at high movement speed.

### Gaps
- No stud measurement for any live Blox Fruits move. A "6-stud radius, 22-stud teleport" result came from a fan concept page and is excluded.
