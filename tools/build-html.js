/* Inline every script and the stylesheet into one HTML file that opens from a phone. */
var fs = require("fs");
var path = require("path");

var root = path.join(__dirname, "..");
var html = fs.readFileSync(path.join(root, "index.html"), "utf8");
var css = fs.readFileSync(path.join(root, "css/game.css"), "utf8");

html = html.replace(/<link rel="stylesheet" href="css\/game\.css">/, "<style>\n" + css + "\n</style>");
html = html.replace(/\s*<link rel="manifest" href="manifest\.webmanifest">\n/, "\n");
html = html.replace(/\s*<link rel="apple-touch-icon" href="icons\/icon-192\.png">\n/, "\n");
html = html.replace(/\s*<link rel="icon" href="icons\/icon-192\.png">\n/, "\n");

html = html.replace(/<script src="([^"]+)"><\/script>/g, function (_, src) {
  var code = fs.readFileSync(path.join(root, src), "utf8");
  return "<script>\n" + code.replace(/<\/script/gi, "<\\/script") + "\n</script>";
});

html = html.replace("<script>\n", "<script>window.BOM_PACKED=true;</script>\n<script>\n");

var out = path.join(root, "book-of-mormon-8bit.html");
fs.writeFileSync(out, html);
var bytes = fs.statSync(out).size;
if (html.indexOf("src=\"js/") !== -1 || html.indexOf("href=\"css/") !== -1) {
  console.error("build still references an external file");
  process.exit(1);
}
console.log("wrote " + out + " (" + bytes + " bytes)");
