/* =========================================================
   ARKLOK - Data Layer & LocalStorage Persistence
   Pre-seeded with realistic construction rental data matching
   all 5 reference dashboard screenshots.
   ========================================================= */

window.ArklokData = (() => {
  const STORAGE_KEY = 'arklok_dash_software_v1';

  const DEFAULT_STATE = {
    company: {
      name: 'ARKLOK LOCAÇÃO INTELIGENTE LTDA',
      cnpj: '48.712.905/0001-34',
      city: 'São Paulo - SP',
      whatsapp: '(11) 98742-3100',
      userName: 'ARKLOK',
      userCode: '5826',
      role: 'Administrador',
      referralCode: 'ARKLOK-PIX200'
    },

    quickAccessIds: ['clientes', 'produtos', 'locacoes', 'devolver'],

    // Exact baseline KPI metrics from screenshots (plus live delta from user actions)
    kpis: {
      weekApproved: 3917.69,
      weekPrevious: 2047.00,
      monthRentals: 9578.44,
      monthPrevious: 24596.70,
      monthQuotes: 9843.00,
      monthQuotesPrevious: 51543.02,
      baseActiveRentals: 21, // + 5 live active records = 26 active rentals
      baseProductsCount: 89, // + 8 live catalog SKUs = 97 products
      conversionQuotes: 25,
      conversionConverted: 21,
      conversionRate: 45
    },

    weeklySeries: {
      '51-2026': {
        label: 'Semana 51, 2026',
        period: '14/12/2026 a 20/12/2026',
        current: [2, 3, 4, 1, 6, 0, 0],
        previous: [2, 7, 2, 10, 3, 1, 0]
      },
      '50-2026': {
        label: 'Semana 50, 2026',
        period: '07/12/2026 a 13/12/2026',
        current: [4, 7, 5, 10, 8, 2, 1],
        previous: [3, 5, 6, 8, 5, 1, 0]
      },
      '49-2026': {
        label: 'Semana 49, 2026',
        period: '30/11/2026 a 06/12/2026',
        current: [6, 8, 9, 7, 11, 4, 1],
        previous: [5, 6, 7, 6, 9, 3, 1]
      },
      '48-2026': {
        label: 'Semana 48, 2026',
        period: '23/11/2026 a 29/11/2026',
        current: [5, 6, 7, 8, 9, 3, 0],
        previous: [4, 7, 5, 9, 6, 2, 1]
      }
    },

    // Monthly Revenue vs Expenses (Em Reais) — exact curve from screenshot 2
    revenueExpenses: {
      months: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
      receitas: [17680, 17020, 13850, 21490, 15640, 12350, 13820, 13440, 12010, 12190, 9180, 12140],
      despesas: [820, 290, 1410, 480, 120, 90, 80, 95, 70, 85, 65, 110]
    },

    // Annual Rentals by Year (2026 matches exact screenshot 1 = 803 total)
    annualRentals: {
      2019: [22, 25, 29, 31, 28, 24, 27, 30, 33, 35, 29, 21],
      2020: [31, 28, 24, 19, 26, 32, 35, 39, 41, 45, 42, 30],
      2021: [42, 40, 46, 48, 52, 47, 45, 51, 54, 58, 55, 36],
      2022: [50, 48, 55, 59, 61, 54, 49, 57, 60, 66, 62, 40],
      2023: [58, 55, 62, 66, 69, 59, 53, 61, 63, 74, 70, 45],
      2024: [64, 61, 68, 70, 72, 60, 54, 59, 61, 82, 76, 44],
      2025: [68, 66, 71, 74, 75, 65, 56, 60, 58, 88, 81, 46],
      2026: [71, 69, 73, 75, 76, 62, 51, 55, 53, 93, 84, 41]
    },

    // Baseline financial counters (screenshots 3) + live records
    accountsBaseline: {
      payable: {
        openToday: { count: 0, value: 0 },
        toApprove: { count: 0, value: 0 },
        approvedUnpaid: { count: 0, value: 0 },
        paidToday: { count: 0, value: 0 },
        dueMonth: { count: 0, value: 0 },
        overdueBaseCount: 0,
        overdueBaseValue: 0
      },
      receivable: {
        openToday: { count: 0, value: 0 },
        receivedToday: { count: 0, value: 0 },
        dueMonthBaseCount: 4,
        dueMonthBaseValue: 1855.50,
        overdueBaseCount: 51,
        overdueBaseValue: 23518.42
      }
    },

    clients: [
      { id: 'CLI-101', name: 'Construtora Horizonte Paulista Ltda', doc: '14.228.590/0001-12', phone: '(11) 99124-8820', address: 'Av. Paulista, 1480 - Bela Vista, SP', status: 'Ativo' },
      { id: 'CLI-102', name: 'Mendes & Filhos Reformas Prediais', doc: '29.884.102/0001-44', phone: '(11) 98410-3321', address: 'Rua Vergueiro, 2290 - Vila Mariana, SP', status: 'Ativo' },
      { id: 'CLI-103', name: 'Eng. Ricardo Almeida (Obra Morumbi)', doc: '348.912.668-09', phone: '(11) 97221-4410', address: 'Rua Giovanni Gronchi, 4120 - Morumbi, SP', status: 'Ativo' },
      { id: 'CLI-104', name: 'Vértice Engenharia & Estruturas', doc: '33.610.774/0001-88', phone: '(11) 96550-1980', address: 'Av. Faria Lima, 3100 - Itaim Bibi, SP', status: 'Ativo' },
      { id: 'CLI-105', name: 'Silveira Acabamentos e Obras', doc: '41.902.311/0001-05', phone: '(11) 98114-5072', address: 'Rua Tuiuti, 1140 - Tatuapé, SP', status: 'Ativo' },
      { id: 'CLI-106', name: 'Condomínio Residencial Jardins Sul', doc: '08.441.209/0001-67', phone: '(11) 99330-2204', address: 'Rua Joaquim Nabuco, 580 - Brooklin, SP', status: 'Inativo' }
    ],

    products: [
      { id: 'EQP-001', name: 'Andaime Tubular 1,50m x 1,00m (Painel)', category: 'Andaimes', stock: 120, rented: 74, dailyRate: 12.50, weeklyRate: 48.00, status: 'Disponível' },
      { id: 'EQP-002', name: 'Escora Metálica Regulável 2,0m a 3,2m', category: 'Escoras', stock: 260, rented: 185, dailyRate: 4.50, weeklyRate: 18.00, status: 'Disponível' },
      { id: 'EQP-003', name: 'Betoneira 400L CSM Motor Monofásico', category: 'Betoneiras', stock: 18, rented: 14, dailyRate: 65.00, weeklyRate: 240.00, status: 'Disponível' },
      { id: 'EQP-004', name: 'Martelete Rompedor 15kg Bosch GSH 16-28', category: 'Marteletes', stock: 22, rented: 16, dailyRate: 95.00, weeklyRate: 380.00, status: 'Disponível' },
      { id: 'EQP-005', name: 'Compactador de Solo Tipo Sapo 4T', category: 'Compactação', stock: 10, rented: 7, dailyRate: 130.00, weeklyRate: 510.00, status: 'Disponível' },
      { id: 'EQP-006', name: 'Placa Vibratória Reversível 120kg', category: 'Compactação', stock: 8, rented: 5, dailyRate: 115.00, weeklyRate: 440.00, status: 'Disponível' },
      { id: 'EQP-007', name: 'Gerador de Energia 8kVA Gasolina', category: 'Energia', stock: 6, rented: 4, dailyRate: 185.00, weeklyRate: 720.00, status: 'Disponível' },
      { id: 'EQP-008', name: 'Serra Mármore / Cortadora de Piso Cliper', category: 'Corte', stock: 12, rented: 8, dailyRate: 110.00, weeklyRate: 420.00, status: 'Disponível' }
    ],

    rentals: [
      { id: 'LOC-2601', clientId: 'CLI-101', clientName: 'Construtora Horizonte Paulista Ltda', items: '24x Andaime Tubular 1,50m + 4x Piso Metálico', startDate: '2026-12-14', endDate: '2026-12-28', value: 1480.00, status: 'Ativa', tag: 'today' },
      { id: 'LOC-2602', clientId: 'CLI-102', clientName: 'Mendes & Filhos Reformas Prediais', items: '1x Betoneira 400L CSM + 1x Martelete 15kg', startDate: '2026-12-15', endDate: '2026-12-22', value: 620.00, status: 'Ativa', tag: 'today' },
      { id: 'LOC-2603', clientId: 'CLI-103', clientName: 'Eng. Ricardo Almeida (Obra Morumbi)', items: '60x Escora Metálica 3,2m', startDate: '2026-12-10', endDate: '2026-12-24', value: 1080.00, status: 'Ativa', tag: 'renewed' },
      { id: 'LOC-2604', clientId: 'CLI-104', clientName: 'Vértice Engenharia & Estruturas', items: '1x Compactador de Solo Sapo + 1x Gerador 8kVA', startDate: '2026-12-16', endDate: '2026-12-23', value: 1230.00, status: 'Ativa', tag: 'renewed' },
      { id: 'LOC-2605', clientId: 'CLI-105', clientName: 'Silveira Acabamentos e Obras', items: '2x Martelete Rompedor 15kg', startDate: '2026-12-18', endDate: '2026-12-25', value: 760.00, status: 'Ativa', tag: 'today' },
      { id: 'ORC-2612', clientId: 'CLI-101', clientName: 'Construtora Horizonte Paulista Ltda', items: '40x Andaime Tubular + 100x Escora Metálica', startDate: '2026-12-19', endDate: '2027-01-18', value: 3450.00, status: 'Orçamento', tag: 'quote' },
      { id: 'ORC-2613', clientId: 'CLI-104', clientName: 'Vértice Engenharia & Estruturas', items: '2x Betoneira 400L + 1x Placa Vibratória', startDate: '2026-12-20', endDate: '2027-01-05', value: 1920.00, status: 'Orçamento', tag: 'quote' }
    ],

    accounts: [
      // Contas a Pagar (4 overdue totaling R$ 514,99 matching screenshot 3)
      { id: 'PAG-01', type: 'pagar', description: 'Manutenção preventiva escovas Martelete Bosch', party: 'Oficina Técnica Paulista', dueDate: '2026-12-10', value: 185.00, status: 'Atrasada' },
      { id: 'PAG-02', type: 'pagar', description: 'Graxa industrial e rolamentos Betoneira 400L', party: 'Casa dos Rolamentos SP', dueDate: '2026-12-12', value: 142.50, status: 'Atrasada' },
      { id: 'PAG-03', type: 'pagar', description: 'Frete entrega obra Vila Mariana', party: 'TransObra Express', dueDate: '2026-12-14', value: 110.00, status: 'Atrasada' },
      { id: 'PAG-04', type: 'pagar', description: 'Tarifa boleto e emissão NF-e lote mensal', party: 'Banco Inter Empresas', dueDate: '2026-12-15', value: 77.49, status: 'Atrasada' },

      // Contas a Receber (3 dueMonth + base 4 = 7 totaling R$ 3.915,50; 3 overdue + base 51 = 54 totaling R$ 26.278,42)
      { id: 'REC-01', type: 'receber', description: 'Locação LOC-2601 — Andaimes Tubulares', party: 'Construtora Horizonte Paulista Ltda', dueDate: '2026-12-22', value: 840.00, status: 'No Mês' },
      { id: 'REC-02', type: 'receber', description: 'Locação LOC-2602 — Betoneira + Martelete', party: 'Mendes & Filhos Reformas Prediais', dueDate: '2026-12-24', value: 620.00, status: 'No Mês' },
      { id: 'REC-03', type: 'receber', description: 'Locação LOC-2603 — Escoras Metálicas', party: 'Eng. Ricardo Almeida (Obra Morumbi)', dueDate: '2026-12-28', value: 600.00, status: 'No Mês' },
      { id: 'REC-04', type: 'receber', description: 'Fatura renovação andaimes Novembro/2026', party: 'Vértice Engenharia & Estruturas', dueDate: '2026-11-30', value: 1240.00, status: 'Atrasada' },
      { id: 'REC-05', type: 'receber', description: 'Locação Gerador 8kVA — Obra Brooklin', party: 'Condomínio Residencial Jardins Sul', dueDate: '2026-12-05', value: 980.00, status: 'Atrasada' },
      { id: 'REC-06', type: 'receber', description: 'Diárias extras Martelete 15kg', party: 'Silveira Acabamentos e Obras', dueDate: '2026-12-09', value: 540.00, status: 'Atrasada' }
    ],

    notifications: [
      { id: 1, title: '4 contas a pagar vencidas', desc: 'Total de R$ 514,99 aguardando baixa financeira.', color: '#ef5366', route: 'financeiro', read: false },
      { id: 2, title: 'Orçamento ORC-2612 pendente', desc: 'Construtora Horizonte Paulista — R$ 3.450,00.', color: '#f59e56', route: 'locacoes', read: false },
      { id: 3, title: '3 entregas/renovações hoje', desc: 'Confira a agenda de locações no painel.', color: '#22c58b', route: 'locacoes', read: false },
      { id: 4, title: 'Estoque de Escoras em 71% locado', desc: '185 de 260 unidades em obra em São Paulo.', color: '#3898ec', route: 'produtos', read: false }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(clone(DEFAULT_STATE), parsed);
    } catch {
      return clone(DEFAULT_STATE);
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Falha ao salvar no localStorage:', e);
    }
  }

  function reset() {
    state = clone(DEFAULT_STATE);
    save();
    return state;
  }

  function formatBRL(val) {
    const num = Number(val) || 0;
    return 'R$ ' + num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDateBR(iso) {
    if (!iso) return '-';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function getComputedMetrics() {
    const activeRentalsLive = state.rentals.filter(r => r.status === 'Ativa' || r.status === 'Atrasada').length;
    const totalActiveRentals = state.kpis.baseActiveRentals + activeRentalsLive;
    const totalProducts = state.kpis.baseProductsCount + state.products.length;

    // Payable summary
    const payLive = state.accounts.filter(a => a.type === 'pagar');
    const payOverdue = payLive.filter(a => a.status === 'Atrasada');
    const payPaidToday = payLive.filter(a => a.status === 'Pago');
    const payMonth = payLive.filter(a => a.status === 'No Mês');

    // Receivable summary
    const recLive = state.accounts.filter(a => a.type === 'receber');
    const recOverdue = recLive.filter(a => a.status === 'Atrasada');
    const recMonth = recLive.filter(a => a.status === 'No Mês');
    const recPaidToday = recLive.filter(a => a.status === 'Recebido');

    const baseP = state.accountsBaseline.payable;
    const baseR = state.accountsBaseline.receivable;

    return {
      activeRentals: totalActiveRentals,
      totalProducts,
      payable: {
        openToday: baseP.openToday,
        toApprove: baseP.toApprove,
        approvedUnpaid: baseP.approvedUnpaid,
        paidToday: {
          count: baseP.paidToday.count + payPaidToday.length,
          value: baseP.paidToday.value + payPaidToday.reduce((s, x) => s + x.value, 0)
        },
        dueMonth: {
          count: baseP.dueMonth.count + payMonth.length,
          value: baseP.dueMonth.value + payMonth.reduce((s, x) => s + x.value, 0)
        },
        overdue: {
          count: baseP.overdueBaseCount + payOverdue.length,
          value: baseP.overdueBaseValue + payOverdue.reduce((s, x) => s + x.value, 0)
        }
      },
      receivable: {
        openToday: baseR.openToday,
        receivedToday: {
          count: baseR.receivedToday.count + recPaidToday.length,
          value: baseR.receivedToday.value + recPaidToday.reduce((s, x) => s + x.value, 0)
        },
        dueMonth: {
          count: baseR.dueMonthBaseCount + recMonth.length,
          value: baseR.dueMonthBaseValue + recMonth.reduce((s, x) => s + x.value, 0)
        },
        overdue: {
          count: baseR.overdueBaseCount + recOverdue.length,
          value: baseR.overdueBaseValue + recOverdue.reduce((s, x) => s + x.value, 0)
        }
      }
    };
  }

  return {
    get state() { return state; },
    save,
    reset,
    formatBRL,
    formatDateBR,
    getComputedMetrics
  };
})();
