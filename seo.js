/* Thẻ tag + từ khóa SEO tự đổi theo ngày, miền (tab) và các tỉnh mở thưởng hôm đó. */
(function () {
  'use strict';
  var C = window.KQXS_CORE;
  if (!C) return;

  // Tên chuẩn để làm từ khóa (khác tên viết gọn trên bảng)
  var NAMES = { 'TP. HCM': 'TP.HCM', 'Thừa T. Huế': 'Thừa Thiên Huế' };
  var CODES = {
    'TP. HCM': 'HCM', 'Đồng Tháp': 'DT', 'Cà Mau': 'CM', 'Tiền Giang': 'TG', 'Kiên Giang': 'KG', 'Đà Lạt': 'DL',
    'Bến Tre': 'BTR', 'Vũng Tàu': 'VT', 'Bạc Liêu': 'BL', 'Đồng Nai': 'DN', 'Cần Thơ': 'CT', 'Sóc Trăng': 'ST',
    'Tây Ninh': 'TN', 'An Giang': 'AG', 'Bình Thuận': 'BTH', 'Vĩnh Long': 'VL', 'Bình Dương': 'BD', 'Trà Vinh': 'TV',
    'Long An': 'LA', 'Bình Phước': 'BP', 'Hậu Giang': 'HG',
    'Kon Tum': 'KT', 'Khánh Hòa': 'KH', 'Thừa T. Huế': 'TTH', 'Phú Yên': 'PY', 'Đắk Lắk': 'DLK', 'Quảng Nam': 'QNM',
    'Đà Nẵng': 'DNG', 'Bình Định': 'BDI', 'Quảng Trị': 'QT', 'Quảng Bình': 'QB', 'Gia Lai': 'GL', 'Ninh Thuận': 'NT',
    'Quảng Ngãi': 'QNG', 'Đắk Nông': 'DNO',
    'Hà Nội': 'HN', 'Quảng Ninh': 'QN', 'Bắc Ninh': 'BN', 'Hải Phòng': 'HP', 'Nam Định': 'ND', 'Thái Bình': 'TB'
  };
  var ABBR = { nam: 'MN', trung: 'MT', bac: 'MB' };
  var GENERAL = ['Kết Quả Xổ Số', 'Kết Quả Xổ Số Mới Nhất', 'Kết Quả Xổ Số Hôm Nay', 'Kết quả xổ số trực tiếp',
    'KẾT QUẢ XỔ SỐ KIẾN THIẾT', 'XỔ SỐ KIẾN THIẾT'];
  var GEN_TAGS = ['#KếtQuảXổSố', '#KếtQuảXổSốHômNay', '#KếtQuảXổSốTrựcTiếp', '#XổSốKiếnThiết'];

  function name(n) { return NAMES[n] || n; }
  function code(n) { return CODES[n] || ''; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tag(s) {
    return '#' + String(s).normalize('NFC').split(/\s+/).map(function (w) {
      w = w.replace(/[^\p{L}\p{M}\p{N}]/gu, '');
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join('');
  }
  function noAccent(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }
  function uniq(a) { var seen = {}; return a.filter(function (x) { var k = x.toLowerCase(); if (seen[k]) return false; seen[k] = 1; return true; }); }

  window.KQXS_SEO = { name: name, code: code };

  var lastSig = '';
  // Đài mở thưởng của một ngày: ngày đang xem lấy theo dữ liệu thật, ngày khác lấy theo lịch
  var WD_FULL = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function makeV(iso) {
    var p = iso.split('-').map(Number), wd = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
    return { iso: iso, dmy: pad2(p[2]) + '/' + pad2(p[1]) + '/' + p[0], dm: pad2(p[2]) + '/' + pad2(p[1]), wd: wd, wdFull: WD_FULL[wd] };
  }
  function addDay(iso, n) { var p = iso.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return d.toISOString().slice(0, 10); }
  function provsOf(k, V) {
    if (V.iso === C.viewDate().iso) return C.provinces(k);
    return C.SCHEDULE[V.wd][k].map(function (n) { return { name: n }; });
  }
  function groupsFor(tab, V) {
    var keys = (tab === 'nam' || tab === 'trung' || tab === 'bac') ? [tab] : ['nam', 'trung', 'bac'];
    return keys.map(function (k) {
      var R = C.REG[k], ab = ABBR[k];
      var provs = provsOf(k, V).map(function (p) { return name(p.name); });
      var raw = provsOf(k, V).map(function (p) { return p.name; });
      var kw = [], tg = [];
      // Theo đúng thứ tự: KQXS từng tỉnh → KẾT QUẢ XỔ SỐ từng tỉnh → các biến thể khác
      provs.forEach(function (p) { kw.push('KQXS ' + p); tg.push(tag('KQXS ' + p)); });
      provs.forEach(function (p) { kw.push('KẾT QUẢ XỔ SỐ ' + p); });
      provs.forEach(function (p, i) {
        var c = code(raw[i]);
        kw.push('Kết quả xổ số ' + p + ' hôm nay');
        kw.push('KQXS ' + p + ' ' + V.dmy);
        kw.push('Xổ số ' + p + ' ' + V.wdFull.toLowerCase() + ' ' + V.dmy);
        kw.push('Xổ số kiến thiết ' + p);
        if (c) { kw.push('XS' + c); tg.push('#XS' + c); }
        tg.push(tag('XổSố ' + p));
      });
      kw.push('KQXS' + ab, 'XS' + ab, 'XS' + ab + ' ' + V.wdFull.toLowerCase(),
        'Kết quả xổ số ' + R.short.toLowerCase() + ' hôm nay',
        'Kết quả xổ số ' + R.short.toLowerCase() + ' ngày ' + V.dmy,
        'Xổ số kiến thiết ' + R.short.toLowerCase(), 'Kết quả xổ số ' + R.short.toLowerCase() + ' trực tiếp');
      tg.unshift('#KQXS' + ab, '#XS' + ab, tag('KếtQuảXổSố ' + R.short));
      return { key: k, title: R.short, provs: provs, kw: uniq(kw), tg: uniq(tg) };
    });
  }

  function setMeta(sel, val) { var e = document.querySelector(sel); if (e) e.setAttribute('content', val); }

  function updateHead(tab, V, groups) {
    var d = V.wdFull + ' ' + V.dmy, title, desc;
    if (groups.length === 1) {
      var g = groups[0], list = g.provs.join(', ');
      title = 'KQXS ' + g.title + ' ' + d + ' – Kết Quả Xổ Số ' + list + ' | Đức Anh';
      desc = 'Kết quả xổ số ' + g.title.toLowerCase() + ' ' + d + ' trực tiếp: ' + list + '. Cập nhật KQXS ' + g.title + ' mới nhất từng giải ngay khi quay thưởng.';
    } else {
      title = 'Kết Quả Xổ Số Hôm Nay ' + d + ' – KQXS 3 Miền Trực Tiếp | Đức Anh';
      desc = 'Kết quả xổ số hôm nay ' + d + ': ' + groups.map(function (g) { return g.title + ' (' + g.provs.join(', ') + ')'; }).join('; ') + '. Xem kết quả xổ số kiến thiết trực tiếp, mới nhất.';
    }
    document.title = title;
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    var all = [];
    groups.forEach(function (g) { all = all.concat(g.kw); });
    setMeta('meta[name="keywords"]', uniq(all.concat(GENERAL)).join(', '));
  }

  function chips(list, cls) {
    return list.map(function (t) { return '<li class="' + cls + '">' + esc(t) + '</li>'; }).join('');
  }

  var store = { tags: '', kw: '', reg: {}, titles: {}, thumbs: {} };

  /* ================= Tiêu đề video (sửa mẫu trong admin, mục 2) ================= */
  // {ngay} 28/11/2026 · {thu} Thứ Bảy · {dai} Đà Nẵng, Quảng Ngãi · {dai_ma} Đà Nẵng XSDNG, Quảng Ngãi XSQNG
  // {dai_gach} Đà Nẵng - Quảng Ngãi · {ma} mã đài đầu tiên (vd ND)
  var TPL = {
    kq_nam: 'Kết Quả Xổ Số Miền Nam ngày {ngay}, KQXS Miền Nam: {dai_ma} #XSMN',
    kq_trung: 'Kết Quả Xổ Số Miền Trung ngày {ngay}, KQXS Miền Trung: {dai_ma} #XSMT',
    kq_bac: 'Kết Quả Xổ Số Miền Bắc ngày {ngay}, KQXS Miền Bắc: Xổ Số {dai} - KQXS{ma} #XSMB',
    tt_nam: 'XSMN Đức Anh - Trực Tiếp Xổ Số Miền Nam - KQXS Miền Nam ngày {ngay}, XSTT Miền Nam, XSMN #XSMN',
    tt_trung: 'XSMT Đức Anh - Trực Tiếp Xổ Số Miền Trung - KQXS Miền Trung ngày {ngay}, XSTT Miền Trung, XSMT #XSMT',
    tt_bac: 'XSMB Đức Anh - Trực Tiếp Xổ Số Miền Bắc - KQXS Miền Bắc ngày {ngay}, KQXS Thủ Đô, XS Đức Anh #XSMB',
    tt_all: 'Kết Quả Xổ Số Đức Anh - Trực Tiếp Xổ Số - KQXS 3 Miền ngày {ngay}: KQXS Miền Nam XSMN, Miền Trung XSMT, Miền Bắc XSMB #KQXS'
  };
  window.KQXS_TITLE_TPL = TPL;
  var SHOW = { 'Thừa T. Huế': 'Thừa Thiên Huế' };
  function showName(n) { return SHOW[n] || n; }
  function thuShort(wd) { return wd === 0 ? 'Chủ Nhật' : 'Thứ ' + (wd + 1); }
  function makeTitle(key, V) {
    var site = (C.getSite && C.getSite()) || {};
    var t = (site.titles && site.titles[key]) || TPL[key] || '';
    var reg = key.split('_')[1];
    var raw = reg === 'all' ? [] : provsOf(reg, V).map(function (p) { return p.name; });
    var names = raw.map(showName);
    return t.replace(/\{ngay\}/g, V.dmy).replace(/\{thu\}/g, V.wdFull)
      .replace(/\{dai_ma\}/g, names.map(function (n, i) { var c = code(raw[i]); return n + (c ? ' XS' + c : ''); }).join(', '))
      .replace(/\{dai_gach\}/g, names.join(' - ')).replace(/\{dai\}/g, names.join(', '))
      .replace(/\{ma\}/g, code(raw[0] || '')).replace(/\s+/g, ' ').trim();
  }
  function fileName(t) { return t.replace(/[\\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').replace(/^[\s.-]+|[\s.]+$/g, '').slice(0, 180) || 'thumbnail'; }

  /* ================= Ảnh thumbnail 16:9 (xem trước nhỏ, tải về 3840×2160) ================= */
  var BG = { tt_all: 'truc-tiep-3-mien', tt_nam: 'truc-tiep-nam', tt_trung: 'truc-tiep-trung', tt_bac: 'truc-tiep-bac', kq_nam: 'ket-qua-nam', kq_trung: 'ket-qua-trung', kq_bac: 'ket-qua-bac' };
  var imgCache = {};
  function bgImage(key) {
    var f = BG[key];
    if (!imgCache[f]) imgCache[f] = new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = 'img/thumb/' + f + '.jpg?v=2026-12-05-6'; });
    return imgCache[f];
  }
  var SERIF = '"Times New Roman", Times, serif';
  function fitText(ctx, txt, maxW, size, weight) {
    var sz = size; ctx.font = weight + ' ' + sz + 'px ' + SERIF;
    while (ctx.measureText(txt).width > maxW && sz > 10) { sz -= 1; ctx.font = weight + ' ' + sz + 'px ' + SERIF; }
    return sz;
  }
  function textAt(ctx, txt, x, y, s, o) {
    ctx.save();
    fitText(ctx, txt, o.maxW * s, o.size * s, o.weight || 'bold');
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 4 * s; ctx.shadowOffsetX = 3 * s; ctx.shadowOffsetY = 3 * s; }
    if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.stroke * s; ctx.strokeStyle = '#fff'; ctx.strokeText(txt, x * s, y * s); ctx.shadowColor = 'transparent'; }
    ctx.fillStyle = o.color; ctx.fillText(txt, x * s, y * s);
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  // Vẽ ảnh: tọa độ theo khung 1280×720 của ảnh nền mẫu, nhân hệ số s cho mọi cỡ ảnh
  function drawThumb(ctx, W, key, V, im) {
    var s = W / 1280, reg = key.split('_')[1], live = key.indexOf('tt_') === 0;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, 0, 0, W, W * 9 / 16);
    var names = reg === 'all' ? [] : provsOf(reg, V).map(function (p) { return showName(p.name); });
    // Cỡ chữ tên đài theo số đài: 1 đài chữ to nhất, 4 đài nhỏ dần cho vừa khung
    var nsz = [0, 72, 66, 58, 50][Math.min(4, names.length)] || 50;
    // Ngày trên ảnh trực tiếp: màu xanh biển cho dễ nhìn
    var BLUE = '#0a5fd8';
    if (reg === 'all') {
      // Ảnh nền 3 miền đã có sẵn dòng "XS Miền Nam - XS Miền Bắc - XS Miền Trung"
      textAt(ctx, V.dmy, 672, 595, s, { size: 150, maxW: 840, color: BLUE, shadow: true });
    } else if (live) {
      // Thứ đặt ngay sau chữ "TRỰC TIẾP" có sẵn trên ảnh nền
      textAt(ctx, thuShort(V.wd), 392, 345, s, { size: 70, maxW: 700, color: BLUE, stroke: 6, align: 'left' });
      textAt(ctx, names.join(' - '), 640, 428, s, { size: Math.min(nsz, 60), maxW: 960, color: '#111' });
      textAt(ctx, V.dmy, 672, 595, s, { size: 150, maxW: 840, color: BLUE, shadow: true });
    } else {
      textAt(ctx, thuShort(V.wd), 640, 338, s, { size: 100, maxW: 520, color: '#2b45e8', stroke: 6 });
      textAt(ctx, V.dmy, 668, 515, s, { size: 156, maxW: 760, color: '#111', shadow: true });
      textAt(ctx, names.join(' - '), 640, 672, s, { size: nsz, maxW: 1180, color: '#2b45e8', stroke: 7 });
    }
  }
  function renderThumbs() {
    var V = store.V || C.viewDate();
    document.querySelectorAll('#tags canvas[data-th]').forEach(function (cv) {
      var key = cv.getAttribute('data-th');
      bgImage(key).then(function (im) { drawThumb(cv.getContext('2d'), cv.width, key, V, im); })
        .catch(function () { var c = cv.getContext('2d'); c.fillStyle = '#eee'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#c00'; c.font = '20px Arial'; c.fillText('Thiếu ảnh nền img/thumb/' + BG[key] + '.jpg', 20, 40); });
    });
  }
  function download4k(key, btn) {
    var V = store.V || C.viewDate(), msg = document.getElementById('tg-msg');
    btn.disabled = true; var old = btn.textContent; btn.textContent = 'Đang tạo ảnh 4K...';
    bgImage(key).then(function (im) {
      var cv = document.createElement('canvas'); cv.width = 3840; cv.height = 2160;
      drawThumb(cv.getContext('2d'), 3840, key, V, im);
      cv.toBlob(function (b) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName(makeTitle(key, V)) + '.png';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        btn.disabled = false; btn.textContent = old;
        if (msg) { msg.textContent = 'Đã tải ảnh 4K'; setTimeout(function () { msg.textContent = ''; }, 2500); }
      }, 'image/png');
    }).catch(function () { btn.disabled = false; btn.textContent = old; if (msg) msg.textContent = 'Không tải được ảnh nền.'; });
  }
  function videoBlock(keys, V) {
    var LB = { kq: 'Tiêu đề video kết quả', tt: 'Tiêu đề video trực tiếp' };
    var h = '<div class="vt">';
    keys.forEach(function (k) {
      var t = makeTitle(k, V); store.titles[k] = t;
      h += '<div class="vt-row"><b>' + (k === 'tt_all' ? 'Tiêu đề video 3 miền (trực tiếp)' : LB[k.split('_')[0]]) + '</b>' +
        '<input type="text" readonly value="' + esc(t) + '" aria-label="' + esc(t) + '"><button type="button" data-copyt="' + k + '">Sao chép tiêu đề</button></div>';
    });
    h += '<div class="thumbs">';
    keys.forEach(function (k) {
      h += '<figure><canvas data-th="' + k + '" width="960" height="540"></canvas><figcaption><span>' + (k.indexOf('tt_') === 0 ? 'Ảnh video trực tiếp' : 'Ảnh video kết quả') +
        ' · 3840×2160</span><button type="button" data-dl="' + k + '">⬇ Tải ảnh 4K</button></figcaption></figure>';
    });
    return h + '</div></div>';
  }

  // Bộ từ khóa & hashtag CHUNG: chỉ cụm từ chung của 3 miền, KHÔNG gộp tên từng đài
  var GEN_KW_BASE = ['Kết quả xổ số', 'Kết quả xổ số hôm nay', 'Kết quả xổ số mới nhất', 'Kết quả xổ số trực tiếp', 'Xổ số hôm nay',
    'Xổ số trực tiếp', 'Xổ số kiến thiết', 'Xổ số 3 miền', 'Kết quả xổ số 3 miền', 'KQXS', 'KQXS 3 miền', 'KQXS hôm nay',
    'Xổ số miền Nam', 'Xổ số miền Trung', 'Xổ số miền Bắc', 'Kết quả xổ số miền Nam', 'Kết quả xổ số miền Trung', 'Kết quả xổ số miền Bắc',
    'XSMN', 'XSMT', 'XSMB', 'KQXSMN', 'KQXSMT', 'KQXSMB', 'Xổ số Đức Anh',
    'xosomiennam', 'xosomientrung', 'xosomienbac', 'ketquaxoso', 'xosohomnay', 'xosotructiep'];
  var GEN_TAGS_BASE = ['#KQXS', '#XoSo3Mien', '#XoSoMienNam', '#XoSoMienTrung', '#XoSoMienBac', '#XSMN', '#XSMT', '#XSMB',
    '#KetQuaXoSo', '#KetQuaXoSoHomNay', '#XoSoHomNay', '#XoSoTrucTiep', '#XoSoKienThiet', '#KQXSHomNay', '#XoSoDucAnh'];
  var REG_ORDER = { nam: ['Nam', 'XSMN', 'KQXSMN', 'xosomiennam'], trung: ['Trung', 'XSMT', 'KQXSMT', 'xosomientrung'], bac: ['Bắc', 'XSMB', 'KQXSMB', 'xosomienbac'] };
  function generalSet(V, regionKey) {
    var kw = GEN_KW_BASE.concat(['Kết quả xổ số ngày ' + V.dmy, 'Xổ số ' + V.wdFull.toLowerCase(), 'KQXS ' + V.dmy]);
    var tg = GEN_TAGS_BASE.slice();
    if (regionKey) {   // xem 1 miền: đưa các từ của miền đó lên đầu
      var hit = function (x) { return REG_ORDER[regionKey].some(function (w) { return x.indexOf(w) >= 0; }); };
      kw = kw.filter(hit).concat(kw.filter(function (x) { return !hit(x); }));
      var th = function (x) { return /Mien(Nam|Trung|Bac)|XSM[NTB]/.test(x) ? x.indexOf({ nam: 'Nam', trung: 'Trung', bac: 'Bac' }[regionKey]) >= 0 || x.indexOf({ nam: 'XSMN', trung: 'XSMT', bac: 'XSMB' }[regionKey]) >= 0 : false; };
      tg = tg.filter(th).concat(tg.filter(function (x) { return !th(x); }));
    }
    return { kw: uniq(kw), tg: uniq(tg).slice(0, 15) };
  }

  var activeDay = 0;
  function build(force) {
    var el = document.getElementById('tags');
    if (!el) return;
    var V0 = C.viewDate(), tab = C.getTab();
    var days = [makeV(V0.iso), makeV(addDay(V0.iso, 1)), makeV(addDay(V0.iso, 2))];
    var V = days[activeDay] || days[0];
    var groups = groupsFor(tab, V);
    var site = (C.getSite && C.getSite()) || {};
    var sig = tab + '|' + V0.iso + '|' + activeDay + '|' + groupsFor(tab, V0).map(function (g) { return g.provs.join(','); }).join('/') + '|' + JSON.stringify(site.titles || {});
    if (!force && sig === lastSig) return;
    lastSig = sig;
    updateHead(tab, V0, groupsFor(tab, V0));
    store.V = V;

    var allTags = [], allKw = [];
    groups.forEach(function (g) { allTags = allTags.concat(g.tg); allKw = allKw.concat(g.kw); });
    store.reg = {};
    groups.forEach(function (g) {
      store.reg[g.key] = {
        tags: uniq(g.tg.concat(GEN_TAGS)).slice(0, 15).join(' '),
        kw: uniq(g.kw.concat(GENERAL, g.kw.concat(GENERAL).map(noAccent))).join(', ')
      };
    });
    // Hashtag & từ khóa chung (YouTube nhận tối đa 15 hashtag)
    var GS = generalSet(V, groups.length === 1 ? groups[0].key : null);
    store.tags = GS.tg.join(' ');
    store.kw = uniq(GS.kw.concat(GS.kw.map(noAccent))).join(', ');

    var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
    var h = '<div class="tg-head"><div><h2>Từ khóa, hashtag, tiêu đề &amp; ảnh video</h2>' +
      '<p>Chọn ngày bên dưới. Tự đổi theo ngày, miền và các đài mở thưởng hôm đó.</p></div><span id="tg-msg" role="status"></span></div>';
    h += '<div class="daytabs" role="tablist">' + days.map(function (d, i) {
      var lab = (d.wd === 0 ? 'Chủ nhật' : 'Thứ ' + (d.wd + 1)) + ' · ' + d.dmy + (d.iso === today ? ' (hôm nay)' : '');
      return '<button type="button" role="tab" data-day="' + i + '" class="' + (i === activeDay ? 'on' : '') + '" aria-selected="' + (i === activeDay) + '">' + lab + '</button>';
    }).join('') + '</div>';
    store.titles = {};
    // Khối từ khóa & hashtag chung (có nút sao chép riêng)
    var gen = '<div class="tg gen"><div class="tg-row"><h3>' + (groups.length > 1 ? 'Từ khóa &amp; hashtag chung 3 miền' : 'Từ khóa &amp; hashtag chung') + ' · ' + esc(V.wdFull) + ', ' + V.dmy + '</h3>' +
      '<div class="tg-btns"><button type="button" data-copy="tags">Sao chép hashtag chung</button><button type="button" data-copy="kw">Sao chép từ khóa chung</button></div></div>' +
      '<ul class="chips">' + chips(GS.tg, 'hash') + '</ul><ul class="chips">' + chips(GS.kw, 'kw') + '</ul></div>';
    if (groups.length > 1) h += '<div class="tg"><h3>KQXS 3 Miền · ' + esc(V.wdFull) + ', ' + V.dmy + '</h3>' + videoBlock(['tt_all'], V) + '</div>' + gen;
    groups.forEach(function (g) {
      h += '<div class="tg"><div class="tg-row"><h3>' + esc(g.title) + ' · ' + esc(g.provs.join(', ')) + '</h3>' +
        '<div class="tg-btns"><button type="button" class="r" data-copy="rtags" data-k="' + g.key + '">Sao chép hashtag ' + esc(g.title) + '</button>' +
        '<button type="button" class="r" data-copy="rkw" data-k="' + g.key + '">Sao chép từ khóa ' + esc(g.title) + '</button></div></div>' +
        '<ul class="chips">' + chips(g.tg, 'hash') + '</ul>' +
        '<ul class="chips">' + chips(g.kw, 'kw') + '</ul>' + videoBlock(['kq_' + g.key, 'tt_' + g.key], V) + '</div>';
    });
    if (groups.length === 1) h += gen;
    el.innerHTML = h;
    renderThumbs();
  }

  function copy(text, ok) {
    var msg = document.getElementById('tg-msg');
    function done(good) { if (msg) { msg.textContent = good ? ok : 'Không sao chép được, hãy bôi đen và copy.'; setTimeout(function () { msg.textContent = ''; }, 2500); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
      var good = false; try { good = document.execCommand('copy'); } catch (e) { }
      document.body.removeChild(t); done(good);
    }
  }
  document.addEventListener('click', function (e) {
    var ct = e.target.closest && e.target.closest('[data-copyt]');
    if (ct) { copy(store.titles[ct.getAttribute('data-copyt')] || '', 'Đã sao chép tiêu đề video'); return; }
    var dt = e.target.closest && e.target.closest('#tags [data-day]');
    if (dt) { activeDay = +dt.getAttribute('data-day') || 0; build(true); return; }
    var dl = e.target.closest && e.target.closest('[data-dl]');
    if (dl) { download4k(dl.getAttribute('data-dl'), dl); return; }
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (!b) return;
    var t = b.getAttribute('data-copy'), k = b.getAttribute('data-k');
    if (t === 'title') { copy(store.titles[k] || '', 'Đã sao chép tiêu đề video'); return; }
    if (t === 'tags') copy(store.tags, 'Đã sao chép hashtag chung (tối đa 15)');
    else if (t === 'kw') copy(store.kw, 'Đã sao chép từ khóa chung');
    else if (t === 'rtags' && store.reg[k]) copy(store.reg[k].tags, 'Đã sao chép hashtag riêng của miền');
    else if (t === 'rkw' && store.reg[k]) copy(store.reg[k].kw, 'Đã sao chép từ khóa riêng của miền');
  });

  document.addEventListener('kqxs:render', function () { build(); });
  document.addEventListener('kqxs:settings', function () { build(true); });
  // Chữ trên ảnh dùng font Times New Roman: vẽ lại khi font đã sẵn sàng
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (document.getElementById('tags')) renderThumbs(); });
  build();
})();
