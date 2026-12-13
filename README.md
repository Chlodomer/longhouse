# Feddersen Wierde House 12

**[Watch the walkthrough](https://chlodomer.github.io/longhouse/)** · [Explore the interactive longhouse](https://chlodomer.github.io/longhouse/viewer.html) · [Download the Blender model](https://github.com/Chlodomer/longhouse/raw/refs/heads/main/blender/House%2012.blend) · [Read the archaeological sources](SOURCES.md)

What can a surviving floor plan tell us about a roof that has disappeared? This project reconstructs a Roman Iron Age farmhouse on the North Sea coast of Lower Saxony, Germany. Its 22 views let you hold the ground plan steady while comparing different ways to support the roof, vent smoke and divide the interior.

![The reconstructed farmhouse with a reed roof and opposed side entrances](images/Exterior.png)

## A first visit

The 37-second film enters through a side door and follows the cross passage around a woven screen. At the hearth the view reverses, looking back down the house towards the cattle stalls. Select **Sound off** to hear the score and ambient sounds. The dot on the plan marks the entrance during the approach and tracks the camera inside.

Choose **Explore in 3D** or open the [viewer](https://chlodomer.github.io/longhouse/viewer.html) in a recent browser with WebGL 2 enabled. The model loads locally in the browser. You can use it without Blender or a GitHub account.

1. Choose **Roof off** and **Open wall**. The hearth marks the living end. Beyond the cross passage, two lines of stalls flank a central walkway. This cattle area is the *byre*.
2. Choose **Plan** and compare **03 Excavated traces** with **04 Floor zones** in the Interpretation menu. Notice which room boundaries become difficult to read when only traces remain.
3. Return to **01 Exterior** and choose **Explode**. Move the slider to separate the thatch, rafters, supports and walls. Select a label or a component to read its attribution and evidence status.
4. Turn on **Source colours**. Compare views **05** and **06** from the same angle. Look along the ridge for the beam and its supports. Then look outside the walls for the alternative supports.
5. Choose **Reset view** to return to the complete exterior.

![Roof and near wall removed, revealing the hearth, oak posts, divided cattle stalls and drainage channels](images/Interior.png)

### Controls

| Control | What it does |
| --- | --- |
| Drag, scroll, right-drag | Orbit, zoom and pan. On a touch screen, drag with one finger or pinch with two. |
| Oblique, Side, End, Plan, Inside | Change viewpoint. Inside starts in the byre facing the living end. Drag to look around. |
| Roof on, Frame, Roof off | Show the covering, expose the roof timbers, or remove the roof assembly. Requesting a missing roof can switch to a compatible scene. |
| Open wall | Remove the near long wall. Some comparison scenes already omit that wall. |
| Explode and Reassemble | Move groups apart or return them to their assembled positions. Separation distances are for inspection. |
| Materials and Source colours | Switch between material colours and the attribution key. |
| Researcher labels | Show or hide callouts. Only a selection appears at once to keep the view readable. |
| Component notes and Isolate component | Find a part by name, inspect it alone, then return to the house. |
| Visible layers | Toggle individual components in the current scene. Selecting a new scene restores its default layers. |

## What survives and what is proposed

The subject is **House 12, settlement horizon 2**. Kossack places the beginning of this phase in the second century CE. An exact construction year is unknown. The term “Germanic longhouse” is a broad starting point. The architecture of a single farm cannot establish the ethnicity of its occupants.

The main references are Jan Schuster’s plan, figure 47.1, and W. Haio Zimmermann’s excavation photograph, figure 3. Both draw on Werner Haarnagel’s excavation. They document the same find. Schuster’s prose on printed page 55 reverses the house and horizon numbers. The figure caption and Zimmermann agree on House 12 in horizon 2.

| Evidence status | How to read it |
| --- | --- |
| Recorded | Published remains, including post positions, wall traces and the hearth. Display heights are symbolic. |
| Inferred | A reading of the remains, such as the functions of the rooms or the extent of a division. |
| Analogy | A feature adapted from another site, a published structural argument or a full-scale experiment. |
| Project | A value or finish chosen to make the reconstruction visible and internally consistent. |

The building measures approximately **30 m by 7–7.5 m** in the scaled plan. Two internal rows of posts divide it into three longitudinal aisles. The initial model uses a wall bearing of 2.05 m, a 7.2 m nominal span and a 42° roof pitch, giving a ridge bearing of about 5.29 m before the covering. These vertical dimensions are adjustable assumptions. The model does not simulate structural loads, smoke movement or thermal performance.

The main plan was scaled from the 5 m bar in Schuster’s figure 47.1. In Blender, one unit represents one metre. The origin is near the middle of the living end. The byre extends along negative Y, X crosses the house and Z points upward. These axes do not imply a compass orientation.

## The 22 scenes

The scene numbers match the browser menu and Blender. They include cutaways, reference views and competing interpretations. Several researchers studied other sites. Their names identify the source of a comparison, without implying that they proposed or endorsed this reconstruction of House 12.

| Scenes | Comparison | Source |
| --- | --- | --- |
| 00–02 | Open side, complete exterior and roof removed | House 12 plan with an upper structure inspired by Tofting |
| 03–04 | Traces versus interpreted floor zones | Haarnagel, Schuster and Zimmermann |
| 05–07 | A supported ridge versus meeting rafters with exterior supports, plus the closed exterior | Lund and Thomsen at Tofting, Nielsen’s Lejre example via Schuster |
| 08–09 | Earlier and revised Danish framing | Flemming Bau’s drawings after Hvass and Hedeager, discussed by Ulf Näsman |
| 10–11 | Horizontal ties in the side aisles versus diagonal braces in the central span | Jochen Komber’s alternatives A and B |
| 12–13 | Two gable openings versus a woven ridge opening | Anna Severine Beck and colleagues, Lejre Houses 10 and 17 |
| 14–15 | Lower and higher lofts with different screens | Project tests informed by the Lejre experiments |
| 16–21 | Three end-support positions, each with closed and vented ends | Schuster’s figure 43, pairs 3a/3c, 4a/4c and 5a/5c |

![Source-colour view showing the Tofting-inspired roof frame in red above the floor zones](images/Scholarly%20colours.png)

### Reading the colour key

Colour identifies an attribution. It does not rank the certainty of the reconstruction. Select a component to see its code, explanation and reference. A note such as **01 p59 fig47.1** means source 01, PDF page 59, figure 47.1. The [annotated bibliography](SOURCES.md) links all 13 studies and the catalogue for the original excavation report.

| Codes | Meaning |
| --- | --- |
| REC · PRJ | Excavation traces · project assumptions |
| SC · ZIM | Schuster’s spatial interpretation · Zimmermann’s reading of the byre |
| LT · NL | Tofting frame · Nielsen’s Lejre frame |
| BAU · NAS | Earlier drawing · revised framing discussed by Näsman |
| KA · KB | Komber’s side ties · central braces |
| B10 · B17 | Lejre experimental houses 10 and 17 |
| SCa · SCc | Schuster’s closed · open ends. The scene number suffix identifies the support position. |

## Using the files

- **Offline viewing** — [download the standalone HTML](https://github.com/Chlodomer/longhouse/raw/refs/heads/main/docs/viewer.html) and open it in a browser. The geometry and viewer library are embedded. External references require a connection.
- **Editing in Blender** — open [House 12.blend](blender/House%2012.blend) in Blender 5.3, the version used for this project. The scene selector and the Natural and Scholar colours workspaces function without scripts. Scenes share objects, so editing a shared beam can change multiple views. Save a working copy first.
- **Optional controls** — review [House controls.py](blender/House%20controls.py) before running it. The macOS launcher expects Blender in Applications. Keep all three files in the same folder. On other systems, run the command below with Blender on your executable path. In the 3D viewport press **N** and select **House 12**.

```sh
blender "blender/House 12.blend" --python "blender/House controls.py"
```

## Rebuilding the viewer

The standalone viewer is [docs/viewer.html](docs/viewer.html). The editable viewer lives in [viewer](viewer/). It uses Three.js for rendering and esbuild for bundling. The checked-in geometry means web-only changes need Node.js and npm, with no Blender export step.

```sh
git clone https://github.com/Chlodomer/longhouse.git
cd longhouse/viewer
npm ci
npm run build
```

Open the generated HTML directly or serve it locally with `python3 -m http.server 8000 --directory ../docs` and visit [the local viewer](http://localhost:8000/viewer.html).

### Updating the geometry

From the **viewer** directory, after editing and saving the Blender file, run the following commands. On macOS the Blender executable is normally at `/Applications/Blender.app/Contents/MacOS/Blender`.

```sh
blender -b "../blender/House 12.blend" --python-exit-code 1 --python extract.py
npm run build
```

The exporter writes scene membership, attribution and material colours to `info.json` and compressed triangle positions and material indices to `mesh.gz`. It reads the base meshes. Apply any modifiers you want included in an export copy first. Coordinates are stored as signed 16-bit millimetres after centring the building. Keep each transformed axis within roughly ±32.7 m or revise the format and decoder together.

Preserve the numbered scene names, object-code prefixes, collection names and the custom properties `Source`, `Status` and `Colour`. If you add a new interpretation, update the matching labels, scene rules and source entries in [app.js](viewer/app.js) and [SOURCES.md](SOURCES.md).

### Checking and publishing changes

Check that all 22 scenes load, labels stay attached while orbiting, the roof and wall controls work, and resetting after an exploded view returns to the complete exterior. Compare the plan and byre view with figures 47.1 and 3 before changing evidence-based positions.

GitHub Pages serves **main → /docs**. Commit the rebuilt HTML alongside any source changes. The film opens at [docs/index.html](docs/index.html). Rebuilding the viewer leaves this page intact. The repository also contains the editable Blender files and preview images.

## About the film

The [film source](film/) reads scene 01 from the same geometry as the viewer. It replaces the display platform with ground and procedural grass. The sunlight, surface textures, straw and flickering hearth illustrate a possible atmosphere. The moving dot uses a simplified drawing of the plan. The original folk-inspired music, wind, wood and hearth sounds were generated with ElevenLabs. The soundtrack is a modern interpretation.

The renderer uses Apple silicon with hardware ray tracing, the macOS command line tools, Python with NumPy, and FFmpeg. From the film directory, run `bash movie.sh /path/to/work` to produce the silent picture. For a new mix, place your own music.mp3, wind.mp3, hearth.mp3 and wood.mp3 in the work directory, then run `bash mix.sh /path/to/work` followed by `bash encode.sh /path/to/work`. The latter writes a full-quality movie next to the repository and a looping web copy in docs. The public movie already contains the mixed audio.

## Research contributions and credits

For a correction, [open an issue](https://github.com/Chlodomer/longhouse/issues) with the scene number, component, proposed change, source and page or figure. Indicate whether the evidence comes from House 12, another building at Feddersen Wierde or a different site.

The public repository links to the archaeological publications. The papers and their illustrations remain with their respective rights holders. The standalone viewer includes the Three.js licence. No additional reuse licence has been assigned to the original project files.
