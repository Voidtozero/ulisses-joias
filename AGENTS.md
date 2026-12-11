# Fluxo de Trabalho — Issue → Branch → PR → Deploy

> **Para qualquer agente de IA (Claude, GPT, Gemini, Copilot ou outro) e para humanos.**
> Este arquivo é normativo. Leia antes de editar qualquer código neste repositório.

## Regra de ouro

**Nenhum código entra na branch principal sem uma Issue e um Pull Request.**

Toda unidade de trabalho — Correção, Melhoria ou Nova Função — segue o ciclo:

```
Issue  →  Branch  →  Commits  →  Pull Request (menciona a Issue)  →  Review  →  Merge  →  Deploy
```

## 1. Abrir a Issue (sempre antes de codar)

Uma Issue por tarefa. Não agrupe tarefas independentes na mesma Issue.

Classifique com exatamente um label de tipo:

| Label | Quando usar |
|---|---|
| `fix` | Correção de comportamento quebrado |
| `enhancement` | Melhoria de algo que já funciona |
| `feature` | Nova função que ainda não existe |

Labels de apoio (opcionais): `docs`, `chore`, `deploy`, `blocked`, `priority:high`.

### Template de Issue

```markdown
## Contexto
O que existe hoje e por que precisa mudar.

## Objetivo
O resultado esperado, em uma frase.

## Escopo
- [ ] Item concreto 1
- [ ] Item concreto 2

## Fora de escopo
O que NÃO será feito nesta Issue.

## Critério de aceite
Como saber que terminou. Verificável, não subjetivo.
```

Criar via CLI:

```bash
gh issue create \
  --title "fix: corrige expiração de token no middleware de auth" \
  --label fix \
  --body-file .github/ISSUE_BODY.md
```

## 2. Criar a branch

Nomeie a partir do tipo e do número da Issue:

```
<tipo>/<numero-da-issue>-<slug-curto>
```

Exemplos: `fix/42-token-expiry`, `feature/57-export-csv`, `enhancement/61-dashboard-load`.

```bash
git checkout main && git pull
git checkout -b fix/42-token-expiry
```

Nunca commite direto em `main`.

## 3. Commits

Conventional Commits, em português ou inglês — mas consistente dentro do repositório.

```
<tipo>(<escopo>): <descrição no imperativo>

Refs #42
```

Tipos: `fix`, `feat`, `refactor`, `docs`, `test`, `chore`, `perf`, `style`.

## 4. Abrir o Pull Request

**Obrigatório: a descrição do PR menciona a Issue.**

Use uma palavra-chave de fechamento para o GitHub encerrar a Issue no merge:
`Closes #42`, `Fixes #42`, `Resolves #42`.

Se o PR apenas avança a Issue sem concluí-la, use `Refs #42`.

### Template de PR

```markdown
## Issue
Closes #42

## O que mudou
Resumo objetivo da mudança.

## Como testar
1. Passo
2. Passo
3. Resultado esperado

## Impacto no deploy
- [ ] Requer migration
- [ ] Requer nova variável de ambiente
- [ ] Requer rebuild de assets
- [ ] Nenhum — deploy padrão

## Checklist
- [ ] Issue mencionada acima
- [ ] Testes passando localmente
- [ ] Sem segredos no diff
- [ ] Preview verificado
```

Criar via CLI:

```bash
gh pr create \
  --title "fix: corrige expiração de token no middleware de auth" \
  --body "## Issue
Closes #42

## O que mudou
..." \
  --base main
```

## 5. Review e merge

- PR precisa de ao menos uma aprovação antes do merge, quando houver outro revisor disponível.
- CI verde é pré-requisito.
- Estratégia de merge: **squash merge**, mantendo o título do PR como mensagem do commit.
- Apague a branch após o merge.

## 6. Deploy

O deploy é consequência do merge, nunca um passo manual paralelo.

- Merge em `main` → deploy de produção.
- PR aberto → deploy de preview automático, cujo link vai no PR.
- Rollback: reverta o PR (`gh pr revert` ou `git revert -m 1 <sha>`) e abra uma Issue `fix` descrevendo a causa.

## Instruções específicas para agentes de IA

0. **Nada de git/GitHub automático.** Edite e teste só localmente. Não crie Issue, branch, commit, push ou PR sem o usuário pedir explicitamente. Ao terminar uma tarefa com código alterado, lembre o usuário de que falta subir (Issue → branch → commit → PR) e pergunte se deve fazer.
1. **Quando o usuário pedir para subir**, verifique se existe uma Issue para a tarefa. Não existe? Crie com `gh issue create` e informe o número ao usuário.
2. **Nunca trabalhe em `main`.** Crie a branch conforme a seção 2.
3. **Ao abrir o PR**, a primeira seção do corpo é sempre `## Issue` com `Closes #N`. PR sem referência a Issue é considerado incompleto.
4. **Não faça merge** sem autorização explícita do usuário. Abrir PR é permitido; fechar é decisão humana.
5. **Uma Issue por tarefa.** Se o pedido do usuário contém três tarefas independentes, abra três Issues e três PRs.
6. **Reporte sempre** os números criados: `Issue #N → PR #M`.
7. Se um trabalho já em andamento não tiver Issue, abra a Issue retroativamente e referencie no PR antes do merge.
8. **Sem coautoria de IA.** Nunca coloque `Co-Authored-By` de IA, "Generated with ..." ou qualquer assinatura de IA em commit, PR, Issue ou release. O autor é só o humano dono do repositório.
