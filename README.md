# Atlas da Pecuária

Edição local revisada de 9 de novembro de 2026, publicada no GitHub Pages.

Abra https://abrandaojr.github.io/pasture_reform_atlas/ para acessar o mapa. Resultados abre a ficha municipal; Ranking compara municípios; Cadeia produtiva mostra estabelecimentos e distâncias.

Os dados e cálculos desta edição são os do pacote Atlas_local_20261109. O detalhamento de concentração de pastagem cobre oito zonas auditadas. As linhas entre imóveis e frigoríficos são esquemáticas e não comprovam fornecimento.

Para abrir localmente, execute `python3 -m http.server 8895` nesta pasta e acesse http://localhost:8895/. Preserve as pastas assets, data e methods. O mapa-base OpenStreetMap requer conexão à internet.

A publicação usa arquivos estáticos na raiz da branch main e .nojekyll. index.html contém a mesma página de entrada de Atlas.html. Não execute o publicador histórico de setembro para atualizar esta edição.

## Leitura dos indicadores

Revisão de 10 de novembro de 2026. Valores observados aparecem arredondados, com unidade e precisão disponível nos detalhes. Cinco segmentos indicam a intensidade da classe original: pressão muito alta preenche cinco; muito baixa, um. Segmentos não representam porcentagem de perda. A nota original fica nos detalhes. Rebanho é contexto. Distâncias são em linha reta e não comprovam fornecimento. GTAs representam cabeças declaradas em guias emitidas, com cobertura e limitações explícitas. Dados e cálculos permanecem os da edição de 9 de novembro.

Verificação local realizada nas quatro páginas, em desktop e celular, com troca de município e idioma. Casos de zero, ausência, limites de classe e notas fracionárias foram verificados.

## Daily Google Sheets validation

The scheduled workflow keeps calculation tests separate from publication checks. `test_published_site.cjs` validates the current landing redirect, seven public page shells, detailed pages, reachable local JavaScript and matching compressed runtime bundles. The profile, query and simulation tests retain their calculation and missing-value checks. They do not require the retired single-page application to be embedded in `index.html`.
