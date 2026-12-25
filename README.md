# Symmetries of an n-gon

[Launch the app](https://visual-algebra.github.io/ngon-symmetries/) · [Visual Algebra gallery](https://visual-algebra.github.io/)

Open `index.html` in a browser. The app works locally without a server. For a file that can be shared on its own, use [Symmetries of an n-gon.html](dist/Symmetries%20of%20an%20n-gon.html). It includes the JavaScript, styles, and KaTeX fonts.

## Getting started

Start with one of the three examples or choose a shape. Use Home to return to the directory. Each choice has its own link, such as [Tri](https://visual-algebra.github.io/ngon-symmetries/#Tri) or [Does order matter?](https://visual-algebra.github.io/ngon-symmetries/#order).

Choose Rect, Tri, Sq, Pent, Hex, Hept, or Oct. A switchboard button applies a move to the current configuration. The gold outline shows the result. Click a dashed axis for a single reflection, or click the curved arrow for a counterclockwise rotation.

- **One motion** is the default. It performs the net rotation or reflection. **Step by step** plays the letters of the word. In Custom, each selected generator is a single move.
- **Compare paths** saves the first path and returns to home. A and B mark the endpoints. Swap paths to replay the first path. Try comparing `rf` and `fr` on the triangle, then add another `r` to the second path.
- **Inverse** asks which single move takes you home. Try a switchboard button or select **Show me**. **Reset** clears both paths and returns home, keeping your display choices.
- **Display** changes the node style and word convention. Open **Reading order** at the top to see illustrated examples for the current polygon and choose a direction. With left-to-right reading, pressing r and then f gives rf. With right-to-left reading it gives fr. Changing direction preserves the current configuration.
- The graph and table open together. Choose **Hide table** to enlarge the graph and **Show table** to bring it back. You can also close either panel with its × and reopen it from the top bar. On a narrow screen the table appears below the graph.
- Select a graph node to walk to it along a shortest path from the current configuration. Click an entry in the key to turn its edges off or on. The reachability count is always measured from home.
- In **Custom**, try generating Hex with a two-step rotation, a half-turn, and a flip. Turn off one color at a time.
- In **Cayley table**, select a cell to play its product from home. The entry is always row times column. Left-to-right applies the row first. Right-to-left applies the column first. **Arrange by subgroup** colors each product by its cluster and orders both axes accordingly. Choose Left cosets for gH or Right cosets for Hg. The graph uses the same coset colors even when you switch the table to Color by element. Choose None to clear them.

## Cayley table gallery

[Start with the square](https://visual-algebra.github.io/ngon-symmetries/#gallery/Sq) or choose **Explore** from any polygon. Compare the order-two tables for a half-turn and two mirrors. Turn off **Show entries** to see the color patterns on their own. Select a table to enlarge it, then use the arrow keys or point to a cell to check a product.

- **One of each kind** shows one subgroup from each conjugacy class. Expand a family beneath its table or choose **All subgroups**. The last two tables use the identity subgroup C₁ and the whole group G.
- **Left cosets** group the rows and columns by gH. **Right cosets** use Hg. The question mark opens a worked example. These choices are independent of reading order.
- **Subgroup blocks** gives each coset its own color. **Elements** gives each move a consistent color across all the tables. **Highlight solid-block tables** uses coset colors and marks the arrangements where every block is solid. Choose **Why?** for examples and the connection to normal subgroups.
- **Open in explorer** transfers the subgroup, coset side and coloring. The gallery uses short rotation and reflection labels even when the explorer uses two reflections. Returning to the same shape keeps your path.

## Conventions

For n = 3 through 8 the identity is 1, r turns counterclockwise by 360°/n, and f exchanges left and right. The two adjacent reflections are s = f and t = fr. Thus st = r. The axis for t changes sides when switching reading direction. In the concentric layout, the red arcs go counterclockwise outside and clockwise inside. Each blue spoke joins a rotation to the result of following it by f. Switching to the two reflections interleaves the two rings on a single circle.

Rect is the Klein four-group. Its identity is e. The horizontal flip h swaps left and right, the vertical flip v swaps top and bottom, and r is a half-turn. Its graph follows Chapter 1 with home at the upper left.

## Development

- `algebra.js` handles multiplication, words, paths, subgroups, and clusters.
- `draw.js` builds the SVG polygons, reflection axes, and Cayley graphs.
- `gallery.js` renders the subgroup gallery, enlarged tables and worked examples.
- `app.js` handles the controls, animations, path comparisons, and tables.
- `node portable.cjs` rebuilds the standalone HTML after editing.
- `node --test test/algebra.test.cjs` checks the algebra, geometric actions, and graph positions.
- `node test/gallery.cjs` checks family expansion, the colors of every block on both sides, zoom, and transfers to the explorer.
- `node test/browser.cjs` checks both versions in Chrome using Playwright. Run the standalone build first. `node test/preview.cjs` captures sample layouts in the system temporary directory.

The two bundled KaTeX fonts are distributed under the [MIT license](fonts/LICENSE).
