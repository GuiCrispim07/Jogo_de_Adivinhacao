# Jogo de Adivinhação

Um jogo de sorte e adivinhação desenvolvido inicialmente em Python para o terminal, agora com uma interface web responsiva. A regra original continua a mesma: você escolhe um número e o Python sorteia outro.

## Como jogar

1. Escolha a dificuldade: fácil (1–5), médio (1–10) ou difícil (1–20).
2. Selecione um número e confirme seu palpite.
3. Veja o número sorteado e o resultado da rodada.
4. Jogue novamente para tentar melhorar sua taxa de acertos.

O sorteio é feito no servidor a cada confirmação, com um palpite por rodada. O navegador guarda partidas, acertos, sequência e as cinco últimas rodadas.

## Executar localmente

É necessário Python 3.10 ou superior. Não há dependências externas.

```bash
git clone https://github.com/GuiCrispim07/Jogo_de_Adivinhacao.git
cd Jogo_de_Adivinhacao
python app.py
```

Abra **http://localhost:8000**. O jogo original permanece disponível com `python "Jogo de Adivinhação.py"`.

## Estrutura

- `Jogo de Adivinhação.py`: versão original de terminal, preservada.
- `game.py`: sorteio, dificuldades e validação do palpite.
- `logic.py`: adaptação dos dados da API.
- `app.py`: aplicação WSGI e servidor local.
- `public/`: interface HTML, CSS e JavaScript.
- `test_app.py`: testes das regras e rotas.

## Testes

```bash
python -m unittest -v
```

## Publicação

Importe o repositório na Vercel (se a interface estiver em uma branch de revisão, selecione essa branch ou faça merge primeiro). O arquivo `pyproject.toml` define a entrada WSGI `app:app`, e os arquivos estáticos ficam em `public/`. Não são necessárias variáveis de ambiente.

A configuração foi preparada conforme a [documentação do runtime Python da Vercel](https://vercel.com/docs/functions/runtimes/python), mas o deploy precisa ser realizado e validado na plataforma.

## Autor

Guilherme Crispim — [GitHub](https://github.com/GuiCrispim07).
