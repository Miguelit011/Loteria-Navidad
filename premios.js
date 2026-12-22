// Lógica de premios del Sorteo de Navidad. Importes en euros por décimo de 20 €.
(function (g) {
  const PEDREA_TOTAL = 1794;
  const PRINCIPALES = [
    ['numero1', 'El Gordo', 400000], ['numero2', 'Segundo premio', 125000], ['numero3', 'Tercer premio', 50000],
    ['numero4', 'Cuarto premio', 20000], ['numero5', 'Cuarto premio', 20000],
    ...[6, 7, 8, 9, 10, 11, 12, 13].map(i => ['numero' + i, 'Quinto premio', 6000]),
  ];
  const APROX = { numero1: 2000, numero2: 1250, numero3: 960 };
  const pad = n => String(n).padStart(5, '0');

  // Lo que ya se puede saber de un número con los premios principales que hayan salido.
  function calcular(num, resumen) {
    const n = Number(num), partes = [];
    for (const [k, nombre, euros] of PRINCIPALES) {
      const p = Number(resumen[k] ?? -1);
      if (!(p >= 0)) continue;
      if (p === n) { partes.push([nombre, euros]); continue; }
      const i = Number(k.slice(6));
      if (APROX[k] && (n === (p + 1) % 100000 || n === (p + 99999) % 100000)) partes.push([`Aproximación (${nombre})`, APROX[k]]);
      if (i <= 5 && Math.floor(n / 100) === Math.floor(p / 100)) partes.push([`Centena (${nombre})`, 100]);
      if (i <= 3 && n % 100 === p % 100) partes.push([`Dos últimas cifras (${nombre})`, 100]);
      if (i === 1 && n % 10 === p % 10) partes.push(['Reintegro', 20]);
    }
    return { total: partes.reduce((s, x) => s + x[1], 0), partes };
  }

  // La lista publica importes por serie de 10 décimos.
  function comprobar(num, resumen, lista) {
    const c = calcular(num, resumen);
    const enLista = Number(lista[String(Number(num))] || 0) / 10;
    if (enLista > c.total) {
      const d = enLista - c.total;
      return { total: enLista, partes: [...c.partes, [d === 100 ? 'Pedrea' : 'Otros premios', d]] };
    }
    return c;
  }

  // Números de la pedrea: los de la lista que cobran 100 € más de lo que explican los principales.
  function pedrea(resumen, lista) {
    const out = [];
    for (const k in lista) if (/^\d{1,5}$/.test(k) && Number(lista[k]) / 10 - calcular(k, resumen).total === 100) out.push(Number(k));
    return out.sort((a, b) => a - b);
  }
  const pedreaContada = (resumen, lista) => pedrea(resumen, lista).length;

  // Premios que se derivan de los principales, agrupados para mostrarlos. bolas es null si aún no ha salido.
  function secundarios(r) {
    const v = k => { const p = Number(r[k] ?? -1); return p >= 0 ? pad(p) : null };
    const grupos = [['numero1', 'Del Gordo'], ['numero2', 'Del segundo premio'], ['numero3', 'Del tercer premio']].map(([k, titulo]) => {
      const s = v(k), n = Number(s), c = s && s.slice(0, 3);
      const filas = [
        { titulo: 'Número anterior y posterior', que: s ? `Aproximaciones al ${s}` : 'Aproximaciones', euros: APROX[k], bolas: s && [pad((n + 99999) % 100000), pad((n + 1) % 100000)] },
        { titulo: 'Misma centena', que: s ? `Del ${c}00 al ${c}99, menos el premiado` : 'Los 99 números de su centena', euros: 100, bolas: s && [c + '··'] },
        { titulo: 'Mismas dos últimas cifras', que: s ? `Terminados en ${s.slice(3)}, menos el premiado` : 'Los 999 con sus dos últimas cifras', euros: 100, bolas: s && ['···' + s.slice(3)] },
      ];
      if (k === 'numero1') filas.push({ titulo: 'Reintegro', que: s ? `Terminados en ${s.slice(4)}, menos el Gordo: recuperas lo jugado` : 'Los 9999 con su última cifra: recuperas lo jugado', euros: 20, bolas: s && ['····' + s.slice(4)] });
      return { titulo, filas };
    });
    const c4 = ['numero4', 'numero5'].map(v);
    grupos.push({ titulo: 'De los cuartos premios', filas: [{ titulo: 'Misma centena', que: c4.some(Boolean) ? 'Cada centena, menos el premiado: ' + c4.map(s => s ? `del ${s.slice(0, 3)}00 al ${s.slice(0, 3)}99` : 'pendiente').join(' y ') : 'Los 99 números de la centena de cada cuarto premio', euros: 100, bolas: c4.some(Boolean) && c4.map(s => s ? s.slice(0, 3) + '··' : '—') }] });
    return grupos;
  }
  const principalesSalidos = r => PRINCIPALES.filter(([k]) => Number(r[k] ?? -1) >= 0).length;
  // El estado «terminado» de la fuente no basta: en 2025 su lista final se dejó un número de la pedrea.
  const completa = (r, l) => principalesSalidos(r) === 13 && pedreaContada(r, l) >= PEDREA_TOTAL;

  // 20 % sobre lo que pase de 40.000 € por décimo, en proporción a lo jugado.
  const bruto = (premio, jugado) => premio * jugado / 20;
  const neto = (premio, jugado) => (premio - Math.max(0, premio - 40000) * 0.2) * jugado / 20;

  g.Premios = { PRINCIPALES, PEDREA_TOTAL, pad, calcular, comprobar, pedrea, pedreaContada, secundarios, principalesSalidos, completa, bruto, neto };
})(typeof window === 'undefined' ? module.exports : window);
