export const pick = (cb) => (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const im = new Image(),
    u = URL.createObjectURL(f);
  im.onload = () => {
    const k = Math.min(1, 800 / im.width),
      c = document.createElement("canvas");
    c.width = im.width * k;
    c.height = im.height * k;
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    cb(c.toDataURL("image/jpeg", 0.82));
    URL.revokeObjectURL(u);
  };
  im.src = u;
};
