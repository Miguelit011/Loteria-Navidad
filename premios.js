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

  function pedreaContada(resumen, lista) {
    let t = 0;
    for (const k in lista) if (/^\d{1,5}$/.test(k) && Number(lista[k]) / 10 - calcular(k, resumen).total === 100) t++;
    return t;
  }
  const principalesSalidos = r => PRINCIPALES.filter(([k]) => Number(r[k] ?? -1) >= 0).length;
  // El estado «terminado» de la fuente no basta: en 2025 su lista final se dejó un número de la pedrea.
  const completa = (r, l) => principalesSalidos(r) === 13 && pedreaContada(r, l) >= PEDREA_TOTAL;

  // 20 % sobre lo que pase de 40.000 € por décimo, en proporción a lo jugado.
  const bruto = (premio, jugado) => premio * jugado / 20;
  const neto = (premio, jugado) => (premio - Math.max(0, premio - 40000) * 0.2) * jugado / 20;

  g.Premios = { PRINCIPALES, PEDREA_TOTAL, pad, calcular, comprobar, pedreaContada, principalesSalidos, completa, bruto, neto };
})(typeof window === 'undefined' ? module.exports : window);
