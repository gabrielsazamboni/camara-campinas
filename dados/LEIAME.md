# Dados abertos: Câmara Municipal de Campinas — atividade legislativa

Fonte: dados públicos do SAPL (https://sapl.campinas.sp.leg.br), a partir de 01/01/2025. Arquivos CSV em UTF-8 com BOM, separados por ponto e vírgula (`;`), refeitos a cada atualização do site.

Coluna vazia significa que o SAPL não informa o valor. Definições dos indicadores e limitações: `sobre.html`.

## materias.csv
Matérias criadas, atualizadas ou citadas por outros registros no período, inclusive as apresentadas antes dele. 38965 linhas.

| coluna | significado |
|---|---|
| `id` | número interno da matéria no SAPL |
| `sigla` | sigla do tipo |
| `numero` | número |
| `ano` | ano |
| `tipo` | tipo por extenso |
| `data_apresentacao` | data de apresentação (AAAA-MM-DD) |
| `ementa` | ementa |
| `assunto` | só para projetos: assunto reconhecido pelo começo da ementa (definições em sobre.html) |
| `autores` | autores, separados por ' \| ' |
| `situacao` | status da última tramitação do período |
| `data_situacao` | data dessa tramitação |
| `resposta` | indicações e requerimentos enviados à Prefeitura: respondida, em complementação, sem resposta ou encerrada sem resposta; vazio quando não se aplica ou não dá para saber |
| `resposta_data` | data em que a 1ª resposta foi registrada (AAAA-MM-DD) |
| `resposta_dias` | dias da apresentação até a 1ª resposta ou, sem resposta, até a geração deste arquivo; vazio nas apresentadas antes do início da coleta |
| `respostas` | quantas respostas foram registradas no período |
| `url_sapl` | endereço no SAPL |
| `pagina` | caminho da página neste site |

## tramitacoes.csv
Tramitações das matérias no período. 83628 linhas.

| coluna | significado |
|---|---|
| `id` | número interno da tramitação no SAPL |
| `materia_id` | número interno da matéria no SAPL |
| `materia` | sigla, número e ano |
| `data` | data da tramitação (AAAA-MM-DD) |
| `status` | status |
| `origem` | unidade de origem |
| `destino` | unidade de destino |
| `urgente` | sim ou não |
| `texto` | texto da ação |

## votacoes.csv
Votações registradas nas reuniões. 4897 linhas.

| coluna | significado |
|---|---|
| `id` | número interno da votação no SAPL |
| `materia_id` | número interno da matéria no SAPL |
| `materia` | sigla, número e ano |
| `sessao_id` | número interno da reunião no SAPL |
| `sessao` | nome da reunião |
| `data` | data da reunião (AAAA-MM-DD) |
| `parte` | Expediente ou Ordem do Dia |
| `modo` | forma da votação (só a nominal tem linhas em votos.csv) |
| `resultado` | resultado |
| `sim` | votos Sim informados no registro |
| `nao` | votos Não informados no registro |
| `abstencoes` | abstenções informadas no registro |
| `observacao` | observação |

## votos.csv
Votos individuais nas votações nominais. 16309 linhas.

| coluna | significado |
|---|---|
| `id` | número interno do voto no SAPL |
| `votacao_id` | id em votacoes.csv |
| `materia_id` | número interno da matéria no SAPL |
| `materia` | sigla, número e ano |
| `data` | data da reunião (AAAA-MM-DD) |
| `parlamentar_id` | número interno do parlamentar no SAPL |
| `parlamentar` | nome parlamentar |
| `partido_atual` | partido na filiação mais recente, não na data do fato |
| `voto` | Sim, Não, Abstenção, Ausente ou outro texto do SAPL |

## presencas.csv
Presenças: uma linha por parlamentar em cada lista; quem faltou não tem linha. 10372 linhas.

| coluna | significado |
|---|---|
| `sessao_id` | número interno da reunião no SAPL |
| `sessao` | nome da reunião |
| `data` | data da reunião (AAAA-MM-DD) |
| `lista` | Reunião (usada no indicador de presença) ou Ordem do Dia |
| `parlamentar_id` | número interno do parlamentar no SAPL |
| `parlamentar` | nome parlamentar |
| `partido_atual` | partido na filiação mais recente, não na data do fato |

## oradores.csv
Oradores inscritos no Expediente das reuniões. 1424 linhas.

| coluna | significado |
|---|---|
| `sessao_id` | número interno da reunião no SAPL |
| `sessao` | nome da reunião |
| `data` | data da reunião (AAAA-MM-DD) |
| `ordem` | ordem de fala |
| `hora_inicio` | hora de início |
| `parlamentar_id` | número interno do parlamentar no SAPL |
| `parlamentar` | nome parlamentar |
| `partido_atual` | partido na filiação mais recente, não na data do fato |

## proposicoes_por_vereador.csv
Matérias apresentadas no período, por vereador; com vários autores, há uma linha para cada um. 40634 linhas.

| coluna | significado |
|---|---|
| `parlamentar_id` | número interno do parlamentar no SAPL |
| `parlamentar` | nome parlamentar |
| `partido_atual` | partido na filiação mais recente, não na data do fato |
| `materia_id` | número interno da matéria no SAPL |
| `materia` | sigla, número e ano |
| `data` | data de apresentação (AAAA-MM-DD) |
| `grupo` | proposição, ou pedido (indicações, requerimentos e semelhantes) |
| `situacao` | status da última tramitação do período |
| `ementa` | ementa |
