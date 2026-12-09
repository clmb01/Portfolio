// 09/12/2026: prove dei calcoli che toccano i soldi (node --test prove/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { caricaApp } from './carica-app.mjs';

const A = caricaApp();
const qui = codice => vm.runInContext(codice, A); // valori creati dentro la pagina finta (Date, Uint8Array…)

test('importi scritti a mano', () => {
  assert.equal(A.parseAmount('12,50'), 12.5);
  assert.equal(A.parseAmount('1.234,56'), 1234.56);
  assert.equal(A.parseAmount('€ 1.000'), 1); // senza virgola il punto è decimale, come nel campo importo
  assert.equal(A.parseAmount('-45,10'), 45.1); // il segno lo decide il pulsante Uscita/Entrata
  assert.equal(A.parseAmount('0,105'), 0.11);
  assert.ok(Number.isNaN(A.parseAmount('')));
  assert.ok(Number.isNaN(A.parseAmount('abc')));
});

test('celle degli estratti conto', () => {
  assert.equal(A.cellToNum(-12.346), -12.35);
  assert.equal(A.cellToNum('-1.234,50 €'), -1234.5);
  assert.equal(A.cellToNum('7,2'), 7.2);
  assert.ok(Number.isNaN(A.cellToNum('')));
  assert.equal(A.cellToIso('05/12/2026'), '2026-12-05');
  assert.equal(A.cellToIso('5.1.26'), '2026-01-05');
  assert.equal(A.cellToIso('2026-03-31T00:00:00'), '2026-03-31');
  assert.equal(A.cellToIso(46361), '2026-12-05'); // numero di serie di Excel
  assert.equal(A.cellToIso(qui('new Date(2026, 11, 5)')), '2026-12-05');
  assert.equal(A.cellToIso('ieri'), null);
});

test('estratto conto .xlsx: colonne riconosciute e righe vuote scartate', () => {
  const buf = qui(`(() => {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Estratto conto'], [],
      ['Data operazione', 'Data contabile', 'Tipologia', 'Nome', 'Descrizione', 'Importo ( € )'],
      ['05/12/2026', '06/12/2026', 'Pagamento', 'Esselunga', 'Spesa', '-64,30'],
      ['01/12/2026', '01/12/2026', 'Bonifico', 'Azienda Srl', 'Stipendio', '2.350,00'],
      ['', '', '', '', 'Saldo', ''],
      ['02/12/2026', '02/12/2026', 'Storno', 'X', 'zero', '0']
    ]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Movimenti');
    return XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  })()`);
  const r = A.parseMovimenti(buf);
  assert.equal(r.rows.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(r.rows[0])), { data: '2026-12-05', importo: -64.3, nome: 'Esselunga', descrizione: 'Spesa', tipologia: 'Pagamento' });
  assert.equal(r.rows[1].importo, 2350);
});

test('estratto conto con colonne Entrate e Uscite separate', () => {
  const buf = qui(`(() => {
    const ws = XLSX.utils.aoa_to_sheet([['Data', 'Causale', 'Entrate', 'Uscite'], ['03/12/2026', 'Bar', '', '2,40'], ['04/12/2026', 'Rimborso', '15', '']]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Foglio1');
    return XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  })()`);
  const r = A.parseMovimenti(buf);
  assert.deepEqual([...r.rows.map(x => x.importo)], [-2.4, 15]);
});

test('file senza movimenti: errore chiaro', () => {
  const buf = qui(`(() => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['ciao']]), 'A'); return XLSX.write(wb, { type: 'array', bookType: 'xlsx' }); })()`);
  assert.throws(() => A.parseMovimenti(buf), /Non trovo i movimenti/);
});

test('XIRR: rendimento annuo con le date dei versamenti', () => {
  // 1000 versati, 1100 dopo un anno esatto (365,25 giorni nel calcolo) → circa +10%
  const r = A.xirr([{ d: '2025-01-01', v: -1000 }, { d: '2026-01-01T06:00:00Z', v: 1100 }]);
  assert.ok(Math.abs(r - 0.10) < 1e-4, r);
  // due versamenti: il secondo pesa per metà anno
  const r2 = A.xirr([{ d: '2025-01-01', v: -1000 }, { d: '2025-07-02', v: -1000 }, { d: '2026-01-01T06:00:00Z', v: 2100 }]);
  assert.ok(r2 > 0.05 && r2 < 0.08, r2);
  // perdita
  assert.ok(A.xirr([{ d: '2025-01-01', v: -1000 }, { d: '2026-01-01T06:00:00Z', v: 900 }]) < 0);
  // casi senza risposta
  assert.equal(A.xirr([{ d: '2025-01-01', v: -1000 }]), null);
  assert.equal(A.xirr([{ d: '2025-01-01', v: -1000 }, { d: '2025-01-01', v: 1000 }]), null);
  assert.equal(A.xirr([{ d: '2025-01-01', v: 1000 }, { d: '2026-01-01', v: 1000 }]), null);
});

test('numeri delle transazioni (DB_Stock)', () => {
  assert.equal(A.parseNum('12,5'), 12.5);
  assert.equal(A.parseNum('1.234,5678'), 1234.5678); // prezzi con più decimali: niente arrotondamento
  assert.ok(Number.isNaN(A.parseNum('')));
});
