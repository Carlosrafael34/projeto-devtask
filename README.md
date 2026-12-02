# DevTask 1.0

O DevTask é um aplicativo simples para organizar tarefas e estudos. Este projeto está sendo desenvolvido como parte do meu aprendizado em HTML, CSS e JavaScript.

## O que já funciona
- Criar tarefas com nome, matéria, prazo, prioridade e observações.
- Editar, excluir e concluir tarefas.
- Pesquisar tarefas e filtrar por status.
- Painel com total, concluídas, pendentes e progresso.
- Tema claro e escuro.
- Salvamento automático no armazenamento local do dispositivo.
- Interface adaptada para computador e celular.

## Tecnologias
HTML5, CSS3, JavaScript, Vite, Electron e Capacitor.

## Executar no navegador
Instale o Node.js LTS. Depois, dentro da pasta do projeto, execute:

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal.

Para gerar a versão de produção:
```bash
npm run build
```

## Gerar instalador para Windows (.exe)
Em um computador Windows:
```bash
npm install
npm run desktop:dist
```
O instalador será criado na pasta `release/`.

## Gerar aplicativo Android (.apk)
É necessário ter o Android Studio e o Android SDK instalados.

Execute uma vez para adicionar a plataforma:
```bash
npm install
npm run android:add
```

Depois, para atualizar os arquivos do app:
```bash
npm run cap:sync
npm run android:open
```
No Android Studio, aguarde a sincronização e use **Build > Build Bundle(s) / APK(s) > Build APK(s)**. O APK de teste será gerado pelo Android Studio.

## Preparar versão iOS (.ipa)
A compilação iOS exige um Mac com Xcode instalado. Execute no Mac:
```bash
npm install
npm run ios:add
npm run cap:sync
npm run ios:open
```
No Xcode, configure a assinatura (Signing) com uma equipe Apple Developer e faça o processo de Archive/Distribute. A instalação e distribuição em iPhone dependem das regras de assinatura da Apple.

## Observações
- As tarefas ficam salvas localmente no navegador/dispositivo. Nesta primeira versão, não existe conta, login nem sincronização entre aparelhos.
- O arquivo `.exe` só pode ser compilado em ambiente Windows de forma confiável; Android precisa do Android Studio; iOS precisa de Mac e Xcode.
- Os arquivos de instalação não são criados automaticamente pelo GitHub ao enviar o código. É necessário compilar cada versão e depois publicar os instaladores na seção **Releases** do repositório.

## Autor
Carlos Rafael — projeto pessoal de estudos e desenvolvimento web.
