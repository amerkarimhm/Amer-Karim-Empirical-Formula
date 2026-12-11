// Amer Karim Empirical Formula - percent composition to the simplest formula, then the molecular one (no DOM)
(function (root) {
  'use strict';

  var AR = {
    H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32,
    Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5, Zn: 65, Br: 80, Ag: 108, I: 127, Ba: 137, Pb: 207
  };

  function element(sym) {
    var s = String(sym == null ? '' : sym).trim();
    var key = s.charAt(0).toUpperCase() + s.slice(1);
    if (!AR[key]) throw new Error('العنصر ' + sym + ' مش في الجدول');
    return key;
  }
  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }

  // The moles of each element in 100 g from the percentages, then divided by the smallest
  function fromPercentages(percent) {
    if (!percent || typeof percent !== 'object') throw new Error('لازم تدخل النسب المئوية');
    var keys = Object.keys(percent);
    if (keys.length < 2) throw new Error('محتاج عنصرين على الأقل');
    var total = 0;
    var moles = {};
    keys.forEach(function (k) {
      var sym = element(k);
      var p = pos(percent[k], 'النسبة');
      total += p;
      moles[sym] = p / AR[sym];
    });
    if (Math.abs(total - 100) > 1) throw new Error('مجموع النسب لازم يكون 100%، وهو ' + total.toFixed(1) + '%');
    return simplify(moles);
  }

  // The same from the masses of each element in the compound
  function fromMasses(mass) {
    if (!mass || typeof mass !== 'object') throw new Error('لازم تدخل كتل العناصر');
    var keys = Object.keys(mass);
    if (keys.length < 2) throw new Error('محتاج عنصرين على الأقل');
    var moles = {};
    keys.forEach(function (k) {
      var sym = element(k);
      moles[sym] = pos(mass[k], 'الكتلة') / AR[sym];
    });
    return simplify(moles);
  }

  // Divide by the smallest and find the smallest whole numbers that fit
  function simplify(moles) {
    var syms = Object.keys(moles);
    var min = Math.min.apply(null, syms.map(function (s) { return moles[s]; }));
    if (!(min > 0)) throw new Error('فيه عنصر بعدد مولات صفر');
    var ratios = {};
    syms.forEach(function (s) { ratios[s] = moles[s] / min; });

    for (var factor = 1; factor <= 6; factor++) {
      var scaled = {}, ok = true;
      syms.forEach(function (s) {
        var v = ratios[s] * factor;
        var r = Math.round(v);
        if (r < 1) { ok = false; return; }
        if (Math.abs(v - r) > 0.12) { ok = false; return; }
        scaled[s] = r;
      });
      if (ok) {
        // reduce by the greatest common divisor so 2:4:2 comes out as 1:2:1
        var g = scaled[syms[0]];
        syms.forEach(function (s) { g = gcd(g, scaled[s]); });
        var counts = {};
        syms.forEach(function (s) { counts[s] = scaled[s] / g; });
        return { counts: counts, factor: factor / g, ratios: ratios };
      }
    }
    throw new Error('النسب دي مش بتطلع أعداد صحيحة بسيطة، راجع القياسات');
  }

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }

  // A metal goes first, then carbon, then hydrogen, then the rest alphabetically
  var METALS = { Na: 1, K: 1, Mg: 1, Ca: 1, Al: 1, Fe: 1, Cu: 1, Zn: 1, Ag: 1, Ba: 1, Pb: 1 };

  function formulaText(counts) {
    function rank(s) {
      if (METALS[s]) return 0;
      if (s === 'C') return 1;
      if (s === 'H') return 2;
      return 3;
    }
    var order = Object.keys(counts).sort(function (a, b) {
      var ra = rank(a), rb = rank(b);
      if (ra !== rb) return ra - rb;
      return a.localeCompare(b);
    });
    return order.map(function (s) { return s + (counts[s] > 1 ? counts[s] : ''); }).join('');
  }

  function formulaMass(counts) {
    var total = 0;
    Object.keys(counts).forEach(function (s) { total += AR[s] * counts[s]; });
    return total;
  }

  // The molecular formula: the empirical one times the whole number that reaches the given molar mass
  function molecularFormula(counts, molarMassG) {
    var empiricalMass = formulaMass(counts);
    var wanted = pos(molarMassG, 'الكتلة المولية');
    var n = wanted / empiricalMass;
    var rounded = Math.round(n);
    if (rounded < 1 || Math.abs(n - rounded) > 0.05) {
      throw new Error('الكتلة المولية مش من مضاعفات كتلة الصيغة الأولية (' + empiricalMass.toFixed(1) + ')');
    }
    var scaled = {};
    Object.keys(counts).forEach(function (s) { scaled[s] = counts[s] * rounded; });
    return { multiplier: rounded, counts: scaled, text: formulaText(scaled), mass: formulaMass(scaled) };
  }

  var api = {
    AR: AR,
    fromPercentages: fromPercentages,
    fromMasses: fromMasses,
    simplify: simplify,
    formulaText: formulaText,
    formulaMass: formulaMass,
    molecularFormula: molecularFormula
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Empirical = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);