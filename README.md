# Atualização: início, desafios e laboratório

A aplicação agora abre no Início. A biblioteca permite escolher exercícios e projetos, e Continue practice retoma o selecionado. A prática abre no modo Focus; Home volta à biblioteca. Full Stack aparece como trilha em preparação, sem oferta de curso pronta.

Os controles Result, Console e Finger guide são independentes. Auto-update HTML / CSS controla a atualização automática, sem desativar o console. Refresh result atualiza o HTML/CSS manualmente; Run JavaScript aplica as interações.

## Modos de aprendizagem atuais

- Guided typing: comparação exata para praticar a referência.
- Step-by-step challenge: quatro atividades preparadas (variáveis, funções, HTML e CSS), com instruções, dicas, consulta ao exemplo sem apagar a tentativa e Check solution. A cor não acusa diferenças caractere a caractere. As verificações cobrem os critérios listados, não provam domínio geral nem analisam todas as etapas de implementação. O resultado registra se houve apoio. Exercícios importados e projetos sem critérios preparados não oferecem esse modo.
- Free lab: escolha explícita da linguagem em exercícios avulsos; em projetos, a linguagem vem da aba. End session registra a sessão sem atribuir aprovação.

Os desafios JavaScript executam em um worker descartável com limite de 1,5 segundo. A prévia interativa continua no iframe e não possui esse limite. A página bloqueia conexões via CSP. Verificações HTML usam o DOM; CSS usa CSSOM para os seletores e propriedades da atividade.

## Persistência e backup

Rascunhos avulsos são preservados por exercício/modo em nexur-learning-v1; projetos conservam seu armazenamento próprio. Referências alteradas não recuperam tentativas antigas incompatíveis. As antigas contagens de memória permanecem armazenadas; as novas conclusões usam a chave de modo challenge.

Export studies baixa um JSON com exercícios, projetos, preferências, rascunhos e progresso. Import a backup valida o arquivo e pede confirmação antes de substituir os estudos locais. Se uma gravação falhar, tenta restaurar os valores anteriores. Guarde um backup antes de importar.

## Verificação desta atualização

node test.cjs cobre os fluxos existentes e os novos: consulta sem perda, rascunhos por modo, retomada, seleção de linguagem, console independente, critérios JavaScript com soluções alternativas e incorretas, validação do backup e proteção contra sobrescrita na recarga. São testes com DOM simulado; a aparência, o Worker e CSSOM/DOM no navegador ainda exigem conferência real.

## Abrir e testar

Abra index.html no mesmo navegador e endereço usados antes para manter acesso ao armazenamento existente. Na tela inicial, escolha um exemplo e use Settings para selecionar o modo. O projeto Interactive learning card mantém abas HTML/CSS/JavaScript. Novos projetos e exercícios são criados pela biblioteca.

A verificação visual desta atualização foi interrompida: a ferramenta não conseguiu identificar com segurança o endereço aberto no Chrome. Os testes locais passaram, mas não substituem a conferência visual e a execução dos desafios no navegador real.


## Personal concept practice
The home page prioritizes Create my exercise and Explore a concept. The concept form prepares a detailed teaching prompt locally; it does not call an AI service. Copy it into your own assistant. The optional prompt viewer also supports manual copying when clipboard access is unavailable.

Paste the returned reference, reconstruction instructions, hints and variation into a personal exercise. Guided typing follows the reference; the step-by-step personal challenge uses explicit self-review (no automatic grading); Free lab displays the optional variation. Prepared built-in challenges retain their existing automatic checks. Learning guides are included in study backups. Existing exercises without a guide remain usable.

The practice toolbar includes Next: step-by-step challenge / Next: free lab. Moving on preserves each mode’s draft and does not require reaching the repetition target. Exercises without a brief go directly to Free lab. Ordinary console output has no log prefix; warnings and errors remain labeled. The teaching prompt now asks for one consistent analogy, execution tracing and separated prediction feedback.

## Project studio
Open studio.html or Create project on the home page. Projects use a separate local browser store (nexur-studio-v1), with cumulative file editing, optional guides and self-reviewed stages. The river mean sample provides six steps and optional numeric-output checks. Existing practice projects remain available and can be copied into the studio.

Use Project backup for files, guide and reflections; Export files downloads a ZIP of code only. Studio backups are separate from Export studies on the practice home page. Restore adds a copy, never overwrites another project.

Web preview resolves relative HTML stylesheet and classic script links. No packages, ES modules, remote resources, binary uploads or multi-page navigation are supported in this first version. Console mode runs the selected JavaScript file in a disposable worker with a two-second limit; web DOM JavaScript runs in a sandboxed iframe. Saved projects and imported guides never execute until Run is pressed. GitHub account connection is not included.

Checks: node test.cjs and node studio.test.cjs.
