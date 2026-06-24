# CLAUDE.md — Sistema de Emissão TISS para Bonificação de Consultas

## Contexto do Projeto

Sistema web para emissão de guias TISS (padrão ANS) voltado à **bonificação de consultas em clínicas terapêuticas**. A primeira operadora suportada é a **Prevent Senior**. O objetivo é ter uma ferramenta simples, de acesso admin, com fluxo semelhante ao sistema FaciliTiss (facilitiss.com.br), de forma que usuários migrados não sintam grande diferença de fluidez.

---

## Decisões de Produto Já Tomadas

- **Guias suportadas:** Guia de Consulta (`guiaConsulta`) e Guia SP/SADT (`guiaSPSADT`). Ambas usam um único formulário com campos dinâmicos — seções de operadora, beneficiário, profissional e data são compartilhadas; a seção "Dados do Atendimento" altera campos conforme o tipo selecionado via toggle.
- **Operadora inicial:** Prevent Senior — `registro_ans = 390125`. O envio é manual: o sistema gera o XML e o usuário faz upload no portal PreventWeb (`preventweb.preventsenior.com.br`). Não há integração via webservice nesta fase.
- **Escopo inicial:** uma clínica só. O schema do banco já está preparado para multi-tenant (`clinica_id` em todas as tabelas), mas a interface e regras de negócio da fase 1 assumem tenant único.
- **Bonificação:** não há código TUSS proprietário da Prevent Senior. A clínica lança o valor e a guia segue o padrão normal ANS. O código TUSS é o do procedimento (ex: `40301012` para psicoterapia individual).
- **Interface de referência:** FaciliTiss. Priorizar fluidez, formulários simples, sem excesso de cliques.

---

## Stack Técnica

| Camada | Tecnologia |
|---|---|
| Backend / API | Node.js + Express |
| Gerador de XML TISS | Python (lxml, xmlschema) |
| Integração Node ↔ Python | `child_process.spawn` passando JSON; ou microserviço Flask local |
| Banco de dados | MySQL |
| Frontend | React (sem framework pesado — Vite + React puro) |
| Estilização | Tailwind CSS |
| Auth | JWT + bcrypt |
| Validação XSD | `xmlschema` (Python) contra XSD público da ANS |

---

## Arquitetura

```
Frontend (React)
    ↓ REST API
Backend (Node.js + Express)
    ├── CRUD MySQL (mysql2)
    ├── Regras de negócio (limite 100 guias/lote, sequencial de lote)
    └── Chama Python para gerar XML
            ↓ child_process / HTTP
        Python (xml_generator.py)
            ├── Monta XML TISS 4.03.00 com lxml
            ├── Calcula hash MD5 do epílogo
            └── Valida contra XSD da ANS (opcional)
                ↓
            Retorna XML como string + hash
                ↓
        Node.js salva no banco + disponibiliza download
```

---

## Banco de Dados (MySQL)

O schema completo está em `schema_tiss.sql`. Tabelas:

1. **clinicas** — dados da clínica, CNPJ, CNES
2. **usuarios** — acesso ao sistema (admin/operador), senha bcrypt
3. **operadoras** — operadoras de saúde vinculadas à clínica, com `registro_ans` e `versao_tiss`
4. **profissionais** — executantes/solicitantes, com conselho, CBOS, CRM/CRP/CREFITO/CRFa
5. **pacientes** — beneficiários
6. **pacientes_planos** — carteirinhas por operadora (1 paciente pode ter vários planos)
7. **guias** — tabela central, unifica Consulta e SP/SADT. Campo `tipo_guia ENUM('CONSULTA','SPSADT')`. Status: `rascunho → pronta → em_lote → enviada → paga → glosada`
8. **guias_itens** — procedimentos/itens da guia (principalmente SP/SADT; Consulta tem 1 item)
9. **lotes** — agrupamento de guias. Máximo 100 guias por lote (regra ANS). Status: `aberto → fechado → enviado → processado`
10. **lotes_guias** — tabela de junção lote ↔ guias
11. **xml_logs** — auditoria de XMLs gerados (hash, validade XSD, usuário, timestamp)
12. **tuss_codigos** — cache local de códigos TUSS para autocomplete (já com seeds de terapias)

---

## Padrão TISS

- **Versão obrigatória:** 4.03.00
- **Namespace:** `http://www.ans.gov.br/padroes/tiss/schemas`
- **Estrutura do XML:**
  ```
  mensagemTISS
    ├── cabecalho
    │     ├── identificacaoTransacao (tipo: ENVIO_LOTE_GUIAS)
    │     ├── origem (CNPJ ou codigoPrestadorNaOperadora)
    │     ├── destino (registroANS da operadora)
    │     └── versaoPadrao (4.03.00)
    ├── prestadorParaOperadora
    │     └── loteGuias
    │           ├── numeroLote
    │           ├── guiasTISS
    │           │     ├── guiaConsulta (0..100)
    │           │     └── guiaSPSADT (0..100)
    │           └── resumoLote (quantidadeGuias, valorApresentado)
    └── epilogo
          └── hash (MD5 calculado sobre o corpo da mensagem)
  ```
- **Regras críticas:**
  - Máximo de **100 guias por lote**
  - O **hash MD5** no epílogo é calculado sobre o conteúdo serializado de `prestadorParaOperadora`
  - `numeroLote` deve ser sequencial e único por clínica+operadora
  - `indicacaoAcidente`: `9` = não acidente (valor padrão para consultas normais)
  - `atendimentoRN`: `S` ou `N` (recém-nascido)

---

## Gerador XML Python

Arquivo: `xml_generator.py`

Funções principais:
- `gerar_lote_xml(lote: dict) -> tuple[str, str]` — recebe dict do lote, retorna `(xml_str, hash_md5)`
- `montar_guia_consulta(guias_tiss, guia)` — monta `<guiaConsulta>`
- `montar_guia_spsadt(guias_tiss, guia)` — monta `<guiaSPSADT>`
- `calcular_hash(dados_xml_str) -> str` — MD5 do corpo
- `validar_xsd(xml_str, xsd_path=None) -> tuple[bool, list]` — validação opcional

**Input esperado pelo gerador (JSON):** ver `exemplo_lote.json`

**Como o Node chama o Python:**
```js
const { execFile } = require('child_process');
execFile('python', ['xml_generator.py', '--lote', 'lote.json', '--output', 'saida.xml'], callback);
```
Ou expor como microserviço Flask na porta 5001 para evitar overhead de processo.

---

## Formulário de Lançamento de Guia

Formulário único com toggle no topo: **"Guia de Consulta"** | **"Guia SP/SADT (Terapias)"**

**Seções comuns (ambos os tipos):**
1. Operadora & Prestador — select operadora, profissional executante (autocomplete), CBOS (preenchido auto), profissional solicitante (pode ser igual ao executante), nº guia prestador (gerado auto), nº autorização
2. Beneficiário — busca por nome/carteirinha, nº carteira, flag RN
3. Datas — data atendimento, caráter (eletivo/urgência), local de atendimento, indicação acidente

**Seção dinâmica — Guia de Consulta:**
- Código TUSS da consulta (autocomplete em `tuss_codigos`)
- Tipo de consulta (1ª consulta / retorno / pré-op)
- Valor total (R$)

**Seção dinâmica — SP/SADT:**
- Tipo de atendimento (1=Consulta, 2=Exame, 3=Terapia, 8=Terapias de apoio)
- Indicação clínica (texto livre / CID)
- Tabela de itens (tabela TUSS, código, descrição, data execução, quantidade, valor unitário → total calculado)
- Botão "+ Adicionar procedimento"

**Comportamento do formulário:**
- Ao trocar o tipo no toggle, esconde/mostra a seção dinâmica sem recarregar a página
- `numeroGuiaPrestador` é gerado automaticamente em sequência pelo backend ao abrir o formulário
- CBOS é preenchido automaticamente ao selecionar o profissional
- Valor total é recalculado em tempo real na tela

---

## Fluxo Principal do Usuário (Admin)

```
1. Cadastrar operadora (Prevent Senior + registro ANS)
2. Cadastrar profissionais (conselho, CBOS)
3. Cadastrar pacientes + carteirinha
4. Lançar guia (formulário acima)
5. Marcar guia como "pronta"
6. Ir em "Lotes" → selecionar guias prontas → "Fechar Lote"
7. Sistema valida: max 100 guias, valores preenchidos
8. Gerar XML → Python produz o arquivo TISS 4.03.00
9. Download do .xml
10. Upload manual no PreventWeb
```

---

## Validação Sem Acesso ao Portal da Prevent Senior

Dois estágios antes do envio real:
1. **XSD da ANS** — `validar_xsd()` no `xml_generator.py` valida estrutura contra schema público. Qualquer XML que passar aqui é estruturalmente aceito por qualquer operadora.
2. **ValidadorTISS.com.br** — ferramenta gratuita online para upload e revisão de erros do XML.

Quando o acesso ao PreventWeb for obtido, os únicos ajustes a confirmar são:
- `registro_ans` correto da Prevent Senior (confirmar: `390125`)
- `codigo_prestador_operadora` que eles atribuem à clínica
- Eventual calendário de envio de lotes que eles impõem

---

## Estrutura de Pastas Sugerida

```
/tiss-system
  /backend                  ← Node.js + Express
    /src
      /routes               ← guias.js, lotes.js, pacientes.js, operadoras.js, auth.js
      /controllers
      /models               ← mysql2 queries
      /middleware           ← auth JWT
      /services
        xml.service.js      ← chama o Python
    app.js
    package.json

  /xml-engine               ← Python
    xml_generator.py
    exemplo_lote.json
    requirements.txt        ← lxml, xmlschema

  /frontend                 ← React + Vite + Tailwind
    /src
      /pages
        Dashboard.jsx
        NovaGuia.jsx
        ListaGuias.jsx
        Lotes.jsx
        Cadastros.jsx
      /components
        GuiaForm.jsx         ← formulário unificado com toggle
        ItensTable.jsx       ← tabela dinâmica de procedimentos SP/SADT
        LoteCard.jsx
      /api                  ← axios calls
    index.html
    vite.config.js

  schema_tiss.sql
  CLAUDE.md
```

---

## Restrições e Regras de Negócio

- Nunca deixar o campo `hash` do epílogo vazio — XML sem hash é rejeitado pela operadora
- `numeroLote` nunca pode se repetir para a mesma clínica+operadora — gerar sequencialmente no banco com `AUTO_INCREMENT` ou controle próprio
- Guia só pode entrar em lote se status = `pronta`
- Ao fechar um lote, alterar status de todas as guias para `em_lote`
- Lote fechado não pode receber novas guias — criar novo lote
- Máximo 100 guias por lote (regra ANS Componente Organizacional)
- Profissional solicitante é obrigatório no XML — se não informado, usar o executante
- `indicacaoAcidente` padrão = `9` (não acidente) para consultas normais de bonificação
- `codigoConsulta` na guiaConsulta deve ser um código TUSS válido — validar contra tabela `tuss_codigos`

---

## Referências

- ANS TISS: https://www.gov.br/ans/pt-br/assuntos/prestadores/padrao-para-troca-de-informacao-de-saude-suplementar-2013-tiss
- Padrão TISS Janeiro/2026: https://www.gov.br/ans/pt-br/assuntos/prestadores/padrao-para-troca-de-informacao-de-saude-suplementar-2013-tiss/padrao-tiss-janeiro-2026
- Validador TISS online: https://app.validadortiss.com.br
- FaciliTiss (referência de UX): https://www.facilitiss.com.br
- PreventWeb (portal do prestador): https://preventweb.preventsenior.com.br