# NEXO — Plataforma de Conexão Acadêmica e Monitoria Escolar

O **NEXO** é uma aplicação web responsiva desenvolvida para conectar estudantes que precisam de apoio acadêmico a monitores disponíveis, com mediação pedagógica de professores e acompanhamento da coordenação escolar.

---

## Visão Geral e Perfis de Acesso

A plataforma organiza a jornada de monitoria em fluxos dedicados para cada perfil:

### Estudante
- **Início:** Resumo de pedidos (`Meus pedidos`, `Em andamento`, `Concluído`), busca rápida por disciplina e monitores em destaque.
- **Encontrar Monitores:** Filtros por busca textual, disciplina, dia disponível e conteúdo específico.
- **Perfil do Monitor e Solicitação:** Visualização de bio, sala de atendimento, conteúdos atendidos e seleção de dia/horário disponível para envio de solicitação.
- **Minha Agenda e Minhas Solicitações:** Acompanhamento de atendimentos futuros, pendentes e concluídos, além de cancelamento quando necessário.

### Monitor
- **Solicitações Recebidas:** Aceite ou recusa (com justificativa) de pedidos enviados pelos estudantes.
- **Meu Perfil e Disponibilidade:** Edição de disciplinas atendidas, conteúdos específicos, local preferencial e gerenciamento de horários disponíveis (criação, pausa/ativação e remoção).
- **Registro de Atendimento:** Conclusão de sessões com confirmação de presença do estudante e observações do conteúdo trabalhado.

### Professor e Coordenação (Administrador)
- **Painel de Coordenação:** Indicadores gerais (`Total de solicitações`, `Atendimentos concluídos`, `Pendentes`, `Estudantes ativos`), gráfico de demanda por disciplina, feed de atividade recente e filtro por período.
- **Encaminhamentos Docentes:** Registro de estudantes sinalizados por professores para acompanhamento prioritário na monitoria.
- **Gerenciamento de Usuários e Disciplinas (Coordenação):** Cadastro, edição, busca, paginação, aprovação de monitores pendentes, suspensão/ativação de contas, gestão do catálogo de disciplinas e restauração dos dados iniciais de demonstração.

### Recursos Compartilhados
- **Autenticação:** Tela de login e cadastro com seleção de perfil e troca rápida de usuário para demonstração.
- **Chat:** Comunicação direta entre estudantes, monitores e professores com atalhos de conversa, status e acesso rápido ao perfil/solicitação.
- **Notificações:** Alertas de confirmação, recusa, lembretes e conclusão de atendimentos com marcação de leitura individual ou em lote.

---

## Identidade Visual

A interface segue uma paleta institucional pensada para legibilidade e contraste em ambiente educacional:

| Token | Cor | Uso Principal |
| :--- | :--- | :--- |
| Azul-escuro | `#163B65` | Cabeçalhos, menu lateral e títulos principais |
| Azul | `#2878C8` | Botões principais, ícones de destaque e links |
| Azul-claro | `#EAF3FC` | Cartões informativos, seleções e áreas destacadas |
| Branco | `#FFFFFF` | Cartões e superfícies principais |
| Cinza | `#64748B` | Textos secundários, bordas e legendas |
| Verde | `#16A36A` | Confirmações e atendimentos concluídos |
| Vermelho | `#DC4545` | Cancelamentos, recusas e alertas |

- **Tipografia:** `Plus Jakarta Sans` (interface e títulos) e `JetBrains Mono` (dados numéricos/tabulares) via Google Fonts.

---

## Tecnologias Utilizadas

- **Linguagem:** TypeScript (`~7.0.2`)
- **Interface:** React `19` (`react` / `react-dom`)
- **Build & Dev Server:** Vite `8` (`@vitejs/plugin-react`)
- **Estilização:** Tailwind CSS `v4` (`@tailwindcss/vite`)
- **Ícones:** `lucide-react`
- **Estado e Persistência:** React Context API + Web Storage API (`localStorage`) para persistência local no navegador

---

## Estrutura do Projeto

```text
├── public/
├── src/
│   ├── components/
│   │   ├── admin/          # Gestão de usuários e disciplinas
│   │   ├── auth/           # Tela de login e cadastro
│   │   ├── chat/           # Comunicação entre usuários
│   │   ├── common/         # Barra superior, sidebar, avatar e logotipo
│   │   ├── coordination/   # Painel de indicadores e encaminhamentos
│   │   ├── monitor/        # Solicitações recebidas e modal de horários
│   │   ├── notifications/  # Central de notificações
│   │   ├── shared/         # Perfil do monitor e agenda compartilhada
│   │   └── student/        # Início do estudante, busca e solicitação
│   ├── context/            # Estado global e regras de negócio (AppContext)
│   ├── data/               # Dados iniciais de demonstração (initialData)
│   ├── types/              # Definições e interfaces TypeScript
│   ├── App.tsx             # Shell principal e roteamento de telas
│   ├── index.css           # Configuração do Tailwind CSS e tokens de tema
│   └── main.tsx            # Ponto de entrada da aplicação
├── index.html
├── metadata.json
├── package.json
└── tsconfig.json
```

---

## Como Executar Localmente

### Pré-requisitos
- Node.js 18+ e npm instalados.

### Instalação e Execução

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/nexo.git
   cd nexo
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento (porta `3000`):
   ```bash
   npm run dev
   ```

4. Acesse no navegador:
   ```text
   http://localhost:3000
   ```

### Outros Scripts

- **Verificar tipagem TypeScript:**
  ```bash
  npm run lint
  ```
- **Gerar build de produção:**
  ```bash
  npm run build
  ```
- **Pré-visualizar build de produção:**
  ```bash
  npm run preview
  ```

---

## Demonstração

Para testar rapidamente todos os fluxos sem criar contas manualmente, utilize o seletor **"Alternar perfil de acesso"** no menu do usuário (canto superior direito) ou acesse pela tela de login:

- **Estudante:** Clara Menezes (`2º Ano A - Ensino Médio`)
- **Monitor:** Lucas Silva (`Matemática e Física`)
- **Professor:** Profª. Helena Duarte (`Departamento de Ciências Exatas`)
- **Coordenação:** Coord. Carlos Mendes (`Coordenação Pedagógica`)
