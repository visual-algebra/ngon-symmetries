# Symmetries of an n-gon

[Launch the app](https://visual-algebra.github.io/ngon-symmetries/) · [Visual Algebra gallery](https://visual-algebra.github.io/)

Open `index.html` in a browser. The app works locally without a server. For a file that can be shared on its own, use [Symmetries of an n-gon.html](dist/Symmetries%20of%20an%20n-gon.html). It includes the JavaScript, styles, and KaTeX fonts.

## Saving an animation

Play a motion, replay a path or collapse a relation, then choose **Export** to save the most recent animation. Choose **MP4 video** for full HD playback or **Animated GIF** for a continuous loop. MP4 appears when the browser can encode H.264. The browser creates the file locally, including in the standalone edition.

## Getting started

The home page gives students three starting points.

- **Choose a group** opens the polygon, switchboard, graph and table for one group.
- **Explore** opens galleries and tools for experimenting with moves, subgroups, words and relations.
- **Challenges** gives a specific goal, checks answers and records progress in this browser.

The original example links still work. Use Home to return to the directory. Each choice has its own link, such as [Tri](https://visual-algebra.github.io/ngon-symmetries/#Tri) or [Does order matter?](https://visual-algebra.github.io/ngon-symmetries/#order).

Choose Rect, Tri, Sq, Pent, Hex, Hept, or Oct. A switchboard button applies a move to the current configuration. The gold outline shows the result. Click a dashed axis for a single reflection, or click the curved arrow for a counterclockwise rotation.

- **One motion** is the default. It performs the net rotation or reflection. **Step by step** plays the letters of the word. In Custom, each selected generator is a single move.
- **Compare paths** saves the first path and returns to home. A and B mark the endpoints. Swap paths to replay the first path. Try comparing `rf` and `fr` on the triangle, then add another `r` to the second path.
- **Inverse** asks which single move takes you home. Try a switchboard button or select **Show me**. **Reset** clears both paths and returns home, keeping your display choices.
- **Display** changes the node style and word convention. Open **Reading order** at the top to see illustrated examples for the current polygon and choose a direction. With left-to-right reading, pressing r and then f gives rf. With right-to-left reading it gives fr. Changing direction preserves the current configuration.
- The graph and table open together. Choose **Hide table** to enlarge the graph and **Show table** to bring it back. You can also close either panel with its × and reopen it from the top bar. On a narrow screen the table appears below the graph.
- Select a graph node to walk to it along a shortest path from the current configuration. Click an entry in the key to turn its edges off or on. The reachability count is always measured from home.
- In **Custom**, try generating Hex with a two-step rotation, a half-turn, and a flip. Turn off one color at a time.
- In **Cayley table**, select a cell to play its product from home. The entry is always row times column. Left-to-right applies the row first. Right-to-left applies the column first. **Arrange by subgroup** colors each product by its cluster and orders both axes accordingly. Choose Left cosets for gH or Right cosets for Hg. The graph uses the same coset colors even when you switch the table to Color by element. Choose None to clear them.

## Cayley graph gallery

[See all seven graphs](https://visual-algebra.github.io/ngon-symmetries/#graphs) with either of the two standard generating pairs. [Choose a subgroup of Hex](https://visual-algebra.github.io/ngon-symmetries/#graphs/Hex/subgroup) to compare its minimal generating sets. **Show subgroup alone** keeps just the component containing the identity.

[Compare graphs of Sq](https://visual-algebra.github.io/ngon-symmetries/#graphs/Sq) or choose **Explore** from any shape. Point to a vertex or select it to track the same element across the gallery. Select a graph heading or the space between its vertices for a larger view. Take the generators to **Explore subgroup** or **Open in explorer**.

- **Featured** starts with a few contrasting choices. **Generating pairs** shows all pairs that reach the whole group. **Non-generating sets** keeps disconnected examples separate. In these graphs gold marks the identity and unreachable vertices are faded. Pairs use two distinct nonidentity elements, in either order only once.
- **Include singles** adds individual moves. **One of each kind** groups sets related by conjugation, applying the same symmetry to all their generators.
- **Natural layouts** follow the chosen moves and separate components. **Fixed positions** keeps each element in place across all cards. **Generator words** uses letters from the key to give a shortest word for each reachable vertex.

## Generating sets and subgroups

[Try the hexagon](https://visual-algebra.github.io/ngon-symmetries/#subgroups/Hex/2,3,6). Can you remove any one of the three selected moves and still reach all twelve elements?

- Choose moves with the numbered polygons, the reflection axes or the graph vertices. Each generator adds its edges to the graph. Point to a reachable move to trace a shortest path from home. The identity is always reached. **Instant** shows everything you can reach, while **Step by step** adds the elements you can reach with one more move. Point to a move or focus it with the keyboard to see a shortest word.
- Gold marks the generated subgroup on the lattice. Green marks the smaller subgroups it contains. **Order** counts the elements in a subgroup. Point to a node to preview its members, or select it to load generators. **Geometry** adds the rotations and mirrors to each node.
- Use **Can I remove a generator?** to check which choices you could drop individually. The URL records the selection for sharing. Open its graph, view the table arranged by that subgroup or try the moves in the explorer.

## Cayley tables and quotients

[Compare all seven tables](https://visual-algebra.github.io/ngon-symmetries/#gallery). For a closer look at quotients, arrange a table by a subgroup. If each block has one coset color, enlarge the table and choose **Collapse blocks**. Each block becomes one entry in the quotient table.

[Start with the square](https://visual-algebra.github.io/ngon-symmetries/#gallery/Sq) or choose **Explore** from any polygon. Compare the order-two tables for a half-turn and two mirrors. Turn off **Show entries** to see the color patterns on their own. Select a table to enlarge it, then use the arrow keys or point to a cell to check a product.

- **One of each kind** shows one subgroup from each conjugacy class. Expand a family beneath its table or choose **All subgroups**. The last two tables use the identity subgroup C₁ and the whole group G.
- **Left cosets** group the rows and columns by gH. **Right cosets** use Hg. The question mark opens a worked example. These choices are independent of reading order.
- **Subgroup blocks** gives each coset its own color. **Elements** gives each move a consistent color across all the tables. **Highlight solid-block tables** uses coset colors and marks the arrangements where every block is solid. Choose **Why?** for examples and the connection to normal subgroups.
- **Open in explorer** transfers the subgroup, coset side and coloring. The gallery uses short rotation and reflection labels even when the explorer uses two reflections. Returning to the same shape keeps your path.

## Words, paths, and relations

[Compare two paths in Tri](https://visual-algebra.github.io/ngon-symmetries/#words/Tri). Play both words, find a loop back to home or look for a shortest word. Save equations with matching endpoints for use in **Group presentations**.

## Group presentations

[Start with the free group](https://visual-algebra.github.io/ngon-symmetries/#presentations/Tri). Choose r and f or s and t. In Rect, r is the half-turn, f and s are h, and t is v. Type a relation, toggle it, edit it or remove it. The editor accepts powers, inverses, parentheses and chains of equalities. It allows 16 relations and up to 96 letters per expanded side. A false relation shows two different configurations and leaves the presentation unchanged.

Try the [Chapter 1 example](https://visual-algebra.github.io/ngon-symmetries/#presentations/Tri/example). With f² = 1 and rf = fr², switch off r³ = 1. Why are there still six vertices? Open the proof, then try rf = fr⁻¹ with the order relation still switched off. Follow the resulting infinite ladder.

Open **Edit history** to revisit the active relations and order at each step for your current generator pair. Choosing a step restores it as a new edit, so you can undo the restoration.

[Compare flip rules in Tri](https://visual-algebra.github.io/ngon-symmetries/#presentations/Tri/compare) and [try Sq](https://visual-algebra.github.io/ngon-symmetries/#presentations/Sq/compare). Keep f² = 1 and choose a cell to see its graph. Without the turn relation, the positive exponent n − 1 gives 2n(n − 2) elements for n ≥ 3. The inverse exponent gives the infinite dihedral group.

[Try the colored free group](https://visual-algebra.github.io/ngon-symmetries/#presentations/Tri/colors). **Color by symmetry** shows the element represented by each word in your chosen group. Turn on **Show original words** to see why different paths can lead to the same color. Select a color to follow it through a collapse. **Preview collapse** maps the visible vertices to the chosen group without editing your relations. Use **Back to my graph** to resume your walk.

**Animate collapse** starts on unless the browser requests reduced motion. When adding a relation provably identifies visible vertices, they move to their common destination. Vertices outside the new neighborhood fade out. **Replay** repeats the last merge.

The numbered polygon follows your walk in the symmetry group. Try four turns in Sq before adding any rules. The square is back home, while the free group still distinguishes r⁴ from 1.

The graph and order describe the group given by the active relations. It can be larger than the selected symmetry group. **Minimal relations** means each rule is individually necessary with the given generators. A shorter presentation may exist.

The app uses normal forms, bounded enumeration and infinite images. An inconclusive search displays a question mark for order or reports undecided relations. Infinite or large graphs show a neighborhood. A provisional graph marks only identifications proved so far and can still have vertices that need merging.

## Challenges

- [Find generators](https://visual-algebra.github.io/ngon-symmetries/#find) starts with a whole group. Higher levels ask for a specified subgroup or the fewest possible generators.
- [Find a minimal set of size 3](https://visual-algebra.github.io/ngon-symmetries/#triple/Hex) starts on Hex, the only group in this collection with a minimal triple. Each of the three moves must be essential.
- [Find all minimal generating sets](https://visual-algebra.github.io/ngon-symmetries/#minimal) collects Cayley graphs as you go. The order in which you pick the generators does not matter. A triple solved in Hex counts toward both challenges.

## Conventions

For n = 3 through 8 the identity is 1, r turns counterclockwise by 360°/n, and f exchanges left and right. The two adjacent reflections are s = f and t = fr. Thus st = r. The axis for t changes sides when switching reading direction. In the concentric layout, the red arcs go counterclockwise outside and clockwise inside. Each blue spoke joins a rotation to the result of following it by f. Switching to the two reflections interleaves the two rings on a single circle.

Rect is the Klein four-group. Its identity is e. The horizontal flip h swaps left and right, the vertical flip v swaps top and bottom, and r is a half-turn. Its graph follows Chapter 1 with home at the upper left.

## Development

- `algebra.js` handles multiplication, words, paths, subgroups, and clusters.
- `draw.js` builds the SVG polygons, reflection axes, and Cayley graphs.
- `gallery.js` renders the table gallery, enlarged tables and worked examples.
- `activities.js` provides the Explore menu and graph gallery. `atlas.js` builds the generator sets, layouts and edges.
- `subgroups.js` handles the interactive lattice, generator choices and shortest words.
- `catalog.js` compares all seven groups. `lessons.js` checks generator sets, quotient products and graph models. `practice.js` handles challenge feedback and saved collections.
- `words.js` compares walks. `presentations.js` runs the editor, `relations.js` analyzes the rules, `neighborhood.js` draws local views and `projection.js` colors and merges vertices.
- `app.js` handles the controls, animations, path comparisons, and tables.
- `node portable.cjs` rebuilds the standalone HTML after editing.
- `node --test test/*.test.cjs` checks the algebra, geometry, generator sets, graph components and subgroup inclusions.
- `node test/flip-rules.cjs` checks the flip comparison, intermediate orders, history restoration and Undo.
- `node test/projection.cjs` checks the colored graph, quotient maps, collapse animation and polygon reference in both reading orders.
- `node test/lessons.cjs` checks presentations, paths, galleries, quotients and saved challenges in Chrome using Playwright. Use `PUBLIC_URL` to run this suite against a published build.
- `node test/activities.cjs` checks graph comparisons, subgroup generation, the lattice and navigation between activities in Chrome using Playwright.
- `node test/gallery.cjs` checks family expansion, the colors of every block on both sides, zoom, and transfers to the explorer.
- `node test/browser.cjs` checks both versions in Chrome using Playwright. Run the standalone build first. `node test/preview.cjs` captures sample layouts in the system temporary directory.

The two bundled KaTeX fonts are distributed under the [MIT license](fonts/LICENSE).
