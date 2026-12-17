# Prime Men Imports — Vitrine digital

Proposta de redesign para uma boutique de moda masculina, com catálogo, curadoria e atendimento por WhatsApp. Implementação estática, sem checkout, conta de cliente, servidor de aplicação ou dependências externas de execução.

## Recursos

- Página inicial editorial, coleções e destaques.
- Catálogo com 249 referências fornecidas no HTML original.
- Busca por nome, marca e código; filtros de categoria/marca; carregamento em lotes.
- Detalhes do produto com seleção de tamanho e link contextualizado para o WhatsApp.
- Lista de interesses armazenada no navegador e consulta de vários produtos em uma única mensagem.
- Layout responsivo e arquivos WebP separados para catálogo e detalhes.

## Estrutura

```text
index.html       página principal
styles.css       estilos e responsividade
catalog.js       dados dos produtos
app.js           filtros, detalhes, seleção e WhatsApp
assets/
  editorial/     imagens da home
  products/      imagens do catálogo e versões para detalhes
```

## Visualização local

A página pode ser aberta diretamente em um navegador moderno pelo arquivo index.html. Para testar por HTTP, na raiz do projeto use:

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000.

## Publicação

O projeto é estático e pode ser hospedado em GitHub Pages ou outro provedor de hospedagem estática sem etapa de compilação. Publique o conteúdo da raiz do repositório, incluindo as pastas de imagens. Valide o endereço publicado em desktop e celular antes de compartilhar com clientes.

## Configuração e revisão antes de publicar

- O número do WhatsApp está centralizado na constante WHATSAPP em app.js e foi mantido a partir do arquivo original. Confirme com o responsável.
- Os dados do catálogo ficam em catalog.js; cada referência possui imagem e imagem de detalhes.
- Confirme autorização para publicar as fotografias e utilizar as marcas citadas no catálogo. Esta proposta não verifica originalidade, procedência, disponibilidade ou direitos de uso.
- Confirme nomes, tamanhos disponíveis, pagamento, prazos, informações da empresa e condições de trocas. Os tamanhos são sugestões de consulta, não estoque confirmado.
- A fotografia editorial, quando usada, é ilustrativa; não representa comprovação de produto disponível.
- Inclua as informações legais e políticas aplicáveis à operação antes de uso comercial.
- Não há integração de estoque, analytics ou backend nesta versão. A lista de interesses fica somente no navegador do visitante.
- Este repositório deve permanecer privado até o responsável aprovar conteúdo e uso de imagens/marcas. Nenhuma licença de redistribuição de material de terceiros é concedida neste projeto.

## Manutenção

As imagens devem ser mantidas em formato WebP, com versões de tamanho adequado para cards e detalhes. Para adicionar um item, insira sua referência em catalog.js com ID único, nome, categoria, marca e caminhos relativos das imagens. Caso uma nova categoria seja adicionada, atualize CATEGORIES no app.js.
