/* The 3D HiAce.
 *
 * A white-over-green high-roof HiAce modelled in code, so there is no model file to host. Units are metres.
 * +x is the front of the van, +y is up, -z is the van's left (awning side).
 */
(function () {
  'use strict';

  var PAINT = {
    upper: 0xf7f6f2,   // white upper body
    lower: '#2f4a35', // lower body, same as --bark in site.css
    glass: 0x10171c,
    trim: 0x1b1d1f,
    chrome: 0xe9edf0
  };

  /* ---- Body profile: [height, value] pairs, interpolated linearly ---- */
  var FRONT = [[.30, 2.58], [.36, 2.67], [.70, 2.69], [.80, 2.66], [1.02, 2.57], [1.16, 2.42], [1.26, 2.27], [1.95, 1.52], [2.08, 1.28], [2.18, .98], [2.25, .55], [2.29, -.1]];
  var REAR = [[.30, -2.62], [.40, -2.69], [1.05, -2.69], [1.30, -2.67], [2.00, -2.57], [2.12, -2.52], [2.22, -2.40], [2.29, -2.1]];
  var HALF = [[.30, .89], [.42, .94], [1.05, .94], [1.26, .92], [1.95, .81], [2.08, .77], [2.18, .69], [2.25, .56], [2.29, .34]];

  function at(table, y) {
    if (y <= table[0][0]) return table[0][1];
    for (var i = 1; i < table.length; i++) {
      if (y <= table[i][0]) {
        var a = table[i - 1], b = table[i];
        return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
      }
    }
    return table[table.length - 1][1];
  }
  var CF = .30, CR = .12; // plan-view corner radii, front and rear

  // Half width of the body at (x, y), and the front/rear face x at (z, y)
  function halfAt(x, y) {
    var w = at(HALF, y), f = at(FRONT, y) - x, r = x - at(REAR, y);
    if (f < CF) { f = Math.max(0, f); return w - CF + Math.sqrt(Math.max(0, CF * CF - (CF - f) * (CF - f))); }
    if (r < CR) { r = Math.max(0, r); return w - CR + Math.sqrt(Math.max(0, CR * CR - (CR - r) * (CR - r))); }
    return w;
  }
  function faceAt(z, y, front) {
    var w = at(HALF, y), c = front ? CF : CR, d = Math.max(0, Math.abs(z) - (w - c));
    var inset = c - Math.sqrt(Math.max(0, c * c - d * d));
    return front ? at(FRONT, y) - inset : at(REAR, y) + inset;
  }

  function build(THREE) {
    var van = new THREE.Group();
    var mat = {
      lower: new THREE.MeshStandardMaterial({ color: PAINT.lower, roughness: .38, metalness: .05, side: THREE.DoubleSide }),
      body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .05, side: THREE.DoubleSide }),
      white: new THREE.MeshStandardMaterial({ color: PAINT.upper, roughness: .38, metalness: .05, side: THREE.DoubleSide }),
      glass: new THREE.MeshStandardMaterial({ color: PAINT.glass, roughness: .08, metalness: .35, side: THREE.DoubleSide }),
      trim: new THREE.MeshStandardMaterial({ color: PAINT.trim, roughness: .8, side: THREE.DoubleSide }),
      chrome: new THREE.MeshStandardMaterial({ color: PAINT.chrome, roughness: .18, metalness: .85, side: THREE.DoubleSide }),
      lamp: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: .55, roughness: .2, side: THREE.DoubleSide }),
      tail: new THREE.MeshStandardMaterial({ color: 0xc3201c, emissive: 0x8c100c, emissiveIntensity: .5, roughness: .3, side: THREE.DoubleSide }),
      amber: new THREE.MeshStandardMaterial({ color: 0xe5ac5a, roughness: .4, side: THREE.DoubleSide }),
      tyre: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .95 }),
      seam: new THREE.MeshStandardMaterial({ color: 0x8d8478, roughness: .8, side: THREE.DoubleSide })
    };
    function add(geo, m, parent) { var o = new THREE.Mesh(geo, m); (parent || van).add(o); return o; }

    /* ---- Body shell: stacked rounded-rectangle rings ---- */
    function ring(y) {
      var pts = [], w = at(HALF, y), f = at(FRONT, y), r = at(REAR, y), i, n = 7, t;
      for (i = 0; i <= n; i++) { t = i / n * Math.PI / 2; pts.push([f - CF + CF * Math.cos(t), w - CF + CF * Math.sin(t)]); }
      for (i = 1; i < 10; i++) { t = i / 10; pts.push([(f - CF) + ((r + CR) - (f - CF)) * t, w]); }
      for (i = 0; i <= n; i++) { t = i / n * Math.PI / 2; pts.push([r + CR - CR * Math.sin(t), w - CR + CR * Math.cos(t)]); }
      var half = pts.length;
      for (i = half - 1; i >= 0; i--) pts.push([pts[i][0], -pts[i][1]]);
      return pts;
    }
    function loft(ys, color) {
      var pos = [], col = [], idx = [], c = new THREE.Color(color), n = 0;
      ys.forEach(function (y) {
        var p = ring(y); n = p.length;
        p.forEach(function (q) { pos.push(q[0], y, q[1]); col.push(c.r, c.g, c.b); });
      });
      for (var j = 0; j < ys.length - 1; j++) for (var i = 0; i < n; i++) {
        var a = j * n + i, b = j * n + (i + 1) % n;
        idx.push(a, a + n, b, b, a + n, b + n);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    add(loft([.30, .36, .42, .56, .70, .80, .92, 1.02], 0xffffff), mat.lower);
    add(loft([1.02, 1.05, 1.16, 1.26, 1.4, 1.6, 1.8, 1.95, 2.02, 2.08, 2.13, 2.18, 2.22, 2.25, 2.275, 2.29], PAINT.upper), mat.body);
    var lid = new THREE.Shape(); ring(2.29).forEach(function (p, i) { i ? lid.lineTo(p[0], p[1]) : lid.moveTo(p[0], p[1]); });
    var lidMesh = add(new THREE.ShapeGeometry(lid), mat.white); lidMesh.rotation.x = Math.PI / 2; lidMesh.position.y = 2.289;
    var pan = add(new THREE.BoxGeometry(5.0, .1, 1.6), mat.trim); pan.position.set(-.02, .29, 0);

    /* ---- Panels that hug the body surface ---- */
    function grid(fn, m, nu, nv) {
      var pos = [], idx = [];
      for (var j = 0; j <= nv; j++) for (var i = 0; i <= nu; i++) pos.push.apply(pos, fn(i / nu, j / nv));
      for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { var a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return add(g, m);
    }
    function num(v, y) { return typeof v === 'function' ? v(y) : v; }
    function side(s, x0, x1, y0, y1, m, out) {
      return grid(function (u, v) { var y = y0 + (y1 - y0) * v, a = num(x0, y), x = a + (num(x1, y) - a) * u; return [x, y, s * (halfAt(x, y) + (out || .012))]; }, m, 14, 6);
    }
    function face(z0, z1, y0, y1, m, out, rear) {
      return grid(function (u, v) { var y = y0 + (y1 - y0) * v, a = num(z0, y), z = a + (num(z1, y) - a) * u; return [faceAt(z, y, !rear) + (rear ? -1 : 1) * (out || .014), y, z]; }, m, 22, 6);
    }

    // Windscreen, bonnet lip, grille, lamps, bumper
    var ws = function (y) { return at(HALF, y) - .075; };
    face(function (y) { return -ws(y); }, ws, 1.27, 1.93, mat.glass, .018);
    face(-.56, .56, .97, 1.03, mat.white, .010);
    face(-.55, .55, .77, .97, mat.trim, .012);
    face(-.55, .55, .925, .965, mat.chrome, .024);
    face(-.52, .52, .845, .875, mat.chrome, .024);
    face(-.55, .55, .765, .795, mat.chrome, .024);
    [-1, 1].forEach(function (s) {
      face(s * .57, s * .915, .77, 1.0, mat.lamp, .016);
      face(s * .57, s * .60, .77, 1.0, mat.chrome, .022);
      face(s * .60, s * .78, .47, .60, mat.trim, .012);
      face(s * .65, s * .73, .50, .57, mat.lamp, .02);
    });
    face(-.52, .52, .46, .60, mat.trim, .012);
    face(-.17, .17, .47, .60, mat.white, .03);
    var badge = add(new THREE.TorusGeometry(.055, .014, 8, 20), mat.chrome);
    badge.position.set(faceAt(0, 1.08, true) + .02, 1.08, 0); badge.rotation.y = Math.PI / 2;

    // Side glass, door seams, handles
    var stripes = [];
    [-1, 1].forEach(function (s) {
      side(s, .72, function (y) { return at(FRONT, y) - .42; }, 1.24, 1.83, mat.glass);
      side(s, -1.0, .52, 1.27, 1.84, mat.glass);
      side(s, -2.42, -1.06, 1.27, 1.84, mat.glass);
      side(s, .605, .625, .42, 1.95, mat.seam, .006);
      side(s, -1.04, -1.02, .80, 1.25, mat.seam, .006);
      side(s, .76, .95, 1.09, 1.125, mat.chrome, .03);
      side(s, .30, .49, 1.09, 1.125, mat.chrome, .03);
      side(s, -2.55, 1.05, .40, .43, mat.trim, .01);
      // The logo's stripes, down both sides
      ['#e6ac45', '#cf6a32', '#a8442a'].forEach(function (c, i) { side(s, -2.52, 1.5, .80 + i * .075, .875 + i * .075, stripes[i] || (stripes[i] = new THREE.MeshStandardMaterial({ color: c, roughness: .4, side: THREE.DoubleSide })), .009); });
      // Mirrors
      var arm = add(new THREE.BoxGeometry(.07, .05, .2), mat.trim); arm.position.set(1.78, 1.32, s * 1.0);
      var mir = add(new THREE.BoxGeometry(.13, .24, .2), mat.chrome); mir.position.set(1.78, 1.40, s * 1.13);
      // Tail lamps
      face(s * .80, s * .925, .92, 1.32, mat.tail, .016, true);
      face(s * .80, s * .925, .84, .91, mat.amber, .016, true);
    });
    // Rear glass, plate, bumper line
    face(function (y) { return -(at(HALF, y) - .13); }, function (y) { return at(HALF, y) - .13; }, 1.34, 1.88, mat.glass, .016, true);
    face(-.17, .17, .86, .98, mat.white, .02, true);
    face(-.86, .86, .42, .56, mat.trim, .012, true);

    // Roll-out awning on the van's left, with its end caps
    var awn = add(new THREE.CylinderGeometry(.085, .085, 3.35, 14), mat.white); awn.rotation.z = Math.PI / 2; awn.position.set(-.72, 2.13, -.84);
    [-2.41, .97].forEach(function (x) { var c = add(new THREE.CylinderGeometry(.095, .095, .06, 14), mat.trim); c.rotation.z = Math.PI / 2; c.position.set(x, 2.13, -.84); });

    // Name on the roof, since the map mostly sees the van from above
    var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
    var cx = cv.getContext('2d'); cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.font = '150px Caprasimo, Cooper, Georgia, serif'; 
    var tex;
    van.paint = function (c) { mat.lower.color.set(c); cx.clearRect(0, 0, 1024, 256); cx.fillStyle = c; cx.fillText('Island Bound', 512, 92, 980); ['#a8442a', '#cf6a32', '#e6ac45'].forEach(function (s, i) { cx.fillStyle = s; cx.fillRect(30, 182 + i * 23, 964, 23); }); if (tex) tex.needsUpdate = true; };
    van.paint(PAINT.lower);
    if (document.fonts && document.fonts.load) document.fonts.load('150px Caprasimo').then(function () { van.paint(PAINT.lower); }); // again, once the lettering is in
    tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    var roof = add(new THREE.PlaneGeometry(2.5, .625), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
    roof.rotation.x = -Math.PI / 2; roof.position.set(-1.1, 2.302, 0);

    /* ---- Wheels ---- */
    var wheels = [], tyre = new THREE.CylinderGeometry(.36, .36, .24, 28); tyre.rotateX(Math.PI / 2);
    var rim = new THREE.CylinderGeometry(.22, .22, .25, 20); rim.rotateX(Math.PI / 2);
    var spoke = new THREE.BoxGeometry(.40, .055, .262), arch = new THREE.CircleGeometry(.455, 28, 0, Math.PI * 2);
    [1.62, -1.49].forEach(function (x) {
      [-1, 1].forEach(function (s) {
        var a = add(arch, new THREE.MeshStandardMaterial({ color: 0x0d0e0f, roughness: 1, side: THREE.DoubleSide })); a.position.set(x, .40, s * .948); a.scale.y = .97;
        var w = new THREE.Group(); w.position.set(x, .36, s * .87); van.add(w);
        add(tyre, mat.tyre, w); add(rim, new THREE.MeshStandardMaterial({ color: 0x3a3d40, roughness: .45, metalness: .5 }), w);
        for (var i = 0; i < 3; i++) { var sp = add(spoke, mat.chrome, w); sp.rotation.z = i * Math.PI / 3; }
        wheels.push(w);
      });
    });
    van.userData.wheels = wheels;
    return van;
  }

  function softShadow(THREE) {
    var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d');
    var g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(14,20,22,.8)'); g.addColorStop(.62, 'rgba(14,20,22,.62)'); g.addColorStop(1, 'rgba(20,28,30,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    var m = new THREE.Mesh(new THREE.PlaneGeometry(6.3, 2.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, .01, .06); return m;
  }

  // A small sky and ground for the paint, glass and chrome to reflect
  function reflections(THREE, renderer) {
    var s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), col = [], p = g.attributes.position, c = new THREE.Color();
    for (var i = 0; i < p.count; i++) { var h = p.getY(i) / 10; c.set(h > 0 ? 0xffffff : 0x8f8a78); if (h > 0) c.lerp(new THREE.Color(0x8fc3e0), Math.min(1, h * 1.3)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    var pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
  }

  /* A van in its own small transparent canvas. The map moves the canvas around;
   * draw() turns the van to match the map's camera. */
  window.makeVan = function (THREE, canvas, size) {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(size, size, false);
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 1, 80);
    scene.environment = reflections(THREE, renderer); scene.environmentIntensity = .75;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa89f86, .9));
    var sun = new THREE.DirectionalLight(0xfff4e0, 2.1); sun.position.set(-6, 10, 5); scene.add(sun);
    var rig = new THREE.Group(), van = build(THREE); rig.add(softShadow(THREE)); rig.add(van); scene.add(rig);
    rig.rotation.order = 'YZX'; // turn, then climb, then lean
    return {
      // Degrees. tilt is nose up, lean is right side down. The road point is the exact middle of the canvas.
      draw: function (heading, bearing, pitch, rolled, tilt, lean) {
        var D = Math.PI / 180;
        rig.rotation.set((lean || 0) * D, (90 - (heading - bearing)) * D, (tilt || 0) * D);
        van.userData.wheels.forEach(function (w) { w.rotation.z = -rolled / .36; });
        var p = Math.max(8, pitch) * D, d = 19;
        cam.position.set(0, Math.cos(p) * d, Math.sin(p) * d); cam.lookAt(0, 0, 0);
        renderer.render(scene, cam);
      },
      paint: function (c) { van.paint(c); },
      dispose: function () { renderer.dispose(); }
    };
  };
})();
