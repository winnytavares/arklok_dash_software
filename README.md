# ARKLOK — Locação Inteligente (`arklok_dash_software`)

Sistema completo de gestão para locadora de equipamentos de construção civil (**Andaimes, Escoras, Betoneiras, Marteletes, Compactadores e Geradores**), inspirado na experiência visual e operacional do Actloc e personalizado com a identidade visual e o mascote oficial da **ARKLOK — Locação Inteligente**.

## Funcionalidades

- **Tela de Login**: Layout limpo em fundo azul-gelo (`#EFF5FF`), card centralizado com recuperação de senha, criação de conta e ilustração exclusiva do mascote **Arklok**.
- **Painel de Gestão Completo**:
  - Cabeçalho da empresa com botões **Indique e ganhe até R$200 no Pix** e **Central de ajuda** (com avatar do mascote).
  - **Acessos rápidos** personalizáveis (*Clientes, Produtos, Locações, Devolver*).
  - **3 Cards KPI com Sparklines** (Locações aprovadas na semana, Locações do mês atual e Orçamentos do mês atual).
  - **Locações Ativas & Produtos** + painel de acompanhamento com abas (*Locações Atrasadas, Locações de Hoje, Locações Renovadas*).
  - **Locações na Semana** (comparativo Semana Atual vs. Semana Anterior com seletor de semana) + **Eficiência Comercial / Conversão de Orçamentos** (gráfico donut).
  - **Contas à Pagar** (6 indicadores) e **Contas à Receber** (4 indicadores) em seções recolhíveis.
  - **Receitas / Despesas (Em Reais)** em gráfico de área suave com tooltips interativos.
  - **Total de Locações Anuais (2019–2026)** com barras verticais em gradiente e seletor interativo por ano.
- **Módulos Operacionais e Financeiros com persistência (`localStorage`)**:
  - **Clientes** (cadastro, busca e gestão).
  - **Produtos / Equipamentos** (controle de estoque, locados, disponíveis, diária e semanal).
  - **Locações & Orçamentos** (criar locação/orçamento, aprovar orçamento com atualização imediata do painel, renovar +7 dias).
  - **Devoluções (Check-in)** de equipamentos retornados ao pátio.
  - **Financeiro** (Contas a Pagar e Receber com baixa de títulos refletida no dashboard).
  - **Configurações da Locadora** e **Busca Rápida (`Ctrl + K`)**.

## Como executar localmente

O projeto é 100% estático (HTML5, CSS3, JavaScript puro e gráficos SVG interativos sem dependências externas). Basta abrir o arquivo `index.html` diretamente no navegador ou publicar via **GitHub Pages**.
