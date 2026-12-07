import { useLocale, type Locale } from '../lib/locale';
import { person } from './site';

/**
 * Em que pé está o acesso ao Fixa. Quando o cadastro abrir (issue #99 do repo do
 * Fixa), troque para 'cadastro-aberto': o status e o botão mudam juntos.
 */
type Acesso = 'teste-fechado' | 'cadastro-aberto';
const ACESSO = 'teste-fechado' as Acesso;

const APP = 'https://fixa.luizfbm.win';

export type Product = {
  slug: 'fixa';
  path: '/fixa';
  name: string;
  /** Linha de status ao lado do nome; sem preço, sem "grátis". */
  status: string;
  promise: string;
  /** Uma frase para o bloco da home. */
  pitch: string;
  /** O parágrafo de abertura da página do produto. */
  summary: string;
  cta: { label: string; href: string; external: boolean };
  steps: { title: string; body: string }[];
  facts: { title: string; body: string }[];
  /** Só no inglês: o app ainda é só em português. */
  languageNote?: string;
  cover: { src: string; alt: string };
  seoDescription: string;
};

type Text = Omit<Product, 'slug' | 'path' | 'name' | 'status' | 'cta' | 'cover'> & {
  status: Record<Acesso, string>;
  cta: Record<Acesso, string>;
  waitlistSubject: string;
  coverAlt: string;
};

const text: Record<Locale, Text> = {
  pt: {
    status: { 'teste-fechado': 'Em teste fechado', 'cadastro-aberto': 'Cadastro aberto' },
    cta: { 'teste-fechado': 'Quero testar', 'cadastro-aberto': 'Criar conta' },
    waitlistSubject: 'Quero testar o Fixa',
    promise: 'Não esqueça o que você estudou.',
    pitch:
      'Você sobe o material do curso, a IA propõe os itens de revisão, você aprova e revisa todo dia no celular, mesmo sem internet.',
    summary:
      'O Fixa transforma o material dos seus cursos em revisão de todo dia. Foto do caderno, PDF, desenho do Excalidraw ou código viram flashcards e exercícios curtos, e a repetição espaçada traz cada um de volta perto da hora em que você ia esquecer. Feito para quem faz cursos longos e certificações de tecnologia, para estudar com uma mão só, no celular.',
    steps: [
      {
        title: 'Suba o material',
        body: 'Foto do caderno, PDF, desenho do Excalidraw, texto ou código, vários de uma vez. Cada arquivo vira uma fonte do curso.'
      },
      {
        title: 'Aprove o que a IA propôs',
        body: 'Uma IA lê cada fonte e propõe flashcards, múltipla escolha, verdadeiro ou falso e lacunas. Você aprova, edita ou descarta, e nada entra no estudo sem passar por você.'
      },
      {
        title: 'Revise todo dia',
        body: 'A tela Hoje mostra o que vence, em sessões de poucos minutos, com uma mão e sem digitar. O agendamento é o FSRS, o mesmo algoritmo que o Anki oferece.'
      }
    ],
    facts: [
      {
        title: 'Funciona sem internet',
        body: 'O app fica na tela de início e o estudo roda no aparelho. Sem rede, a Hoje e a sessão funcionam igual, e tudo sincroniza quando a conexão volta. Trocou de celular, é só entrar de novo que o histórico volta.'
      },
      {
        title: 'Cada item mostra de onde saiu',
        body: 'Um toque em Ver na fonte abre o original na página do PDF, nas linhas do texto ou no bloco do desenho de onde a pergunta saiu.'
      },
      {
        title: 'Seu material não treina IA',
        body: 'A geração só usa provedores que não guardam nem treinam com o que recebem. Se nenhum estiver disponível, a geração falha em vez de mandar o material para outro.'
      },
      {
        title: 'Conversa com o Claude',
        body: 'Conecte o Claude e peça para ele criar itens a partir de uma conversa, contar o que vence hoje ou arrumar um curso. Ele só entra com a sua autorização, e você desconecta quando quiser.'
      }
    ],
    coverAlt:
      'Três telas do Fixa no iPhone: a Hoje com os itens para revisar, uma múltipla escolha corrigida com a explicação e a Fila com um item gerado esperando aprovação.',
    seoDescription:
      'Fixa transforma o material dos seus cursos em revisão de todo dia no celular: a IA propõe flashcards e exercícios, você aprova, e a repetição espaçada traz cada item de volta. Funciona sem internet.'
  },
  en: {
    status: { 'teste-fechado': 'In closed testing', 'cadastro-aberto': 'Open for sign-ups' },
    cta: { 'teste-fechado': 'I want to try it', 'cadastro-aberto': 'Create an account' },
    waitlistSubject: 'I want to try Fixa',
    promise: 'Stop forgetting what you studied.',
    pitch:
      'You upload your course material, the AI proposes review items, you approve them and review every day on your phone, even offline.',
    summary:
      'Fixa turns the material from your courses into daily review. Notebook photos, PDFs, Excalidraw drawings or code become flashcards and short exercises, and spaced repetition brings each one back close to when you would have forgotten it. Built for people taking long courses and tech certifications, to study one-handed on a phone.',
    steps: [
      {
        title: 'Upload your material',
        body: 'Notebook photos, PDFs, Excalidraw drawings, text or code, several at once. Each file becomes a source in the course.'
      },
      {
        title: 'Approve what the AI proposed',
        body: 'An AI reads each source and proposes flashcards, multiple choice, true or false and fill-in-the-blank items. You approve, edit or discard them, and nothing enters your study without going through you.'
      },
      {
        title: 'Review every day',
        body: 'The Today screen shows what is due, in sessions of a few minutes, one-handed and with no typing. Scheduling is FSRS, the same algorithm Anki offers.'
      }
    ],
    facts: [
      {
        title: 'Works offline',
        body: 'The app lives on your home screen and studying runs on the device. With no network, Today and the session work the same, and everything syncs once the connection is back. New phone? Sign in again and your history comes back.'
      },
      {
        title: 'Every item shows where it came from',
        body: 'One tap on See in source opens the original at the PDF page, the lines of text or the block of the drawing the question came from.'
      },
      {
        title: 'Your material does not train AI',
        body: 'Generation only uses providers that neither keep nor train on what they receive. If none is available, generation fails instead of sending your material somewhere else.'
      },
      {
        title: 'Talks to Claude',
        body: 'Connect Claude and ask it to create items from a conversation, tell you what is due today or tidy up a course. It only gets in with your authorization, and you can disconnect it whenever you want.'
      }
    ],
    languageNote: 'Fixa is only in Portuguese for now.',
    coverAlt:
      'Three Fixa screens on an iPhone: Today with the items to review, a graded multiple choice question with its explanation and the Queue with a generated item waiting for approval.',
    seoDescription:
      'Fixa turns the material from your courses into daily review on your phone: the AI proposes flashcards and exercises, you approve them, and spaced repetition brings each item back. Works offline.'
  }
};

function build(locale: Locale): Product {
  const t = text[locale];
  const cta =
    ACESSO === 'cadastro-aberto'
      ? { label: t.cta[ACESSO], href: `${APP}/entrar`, external: true }
      : {
          label: t.cta[ACESSO],
          href: `mailto:${person.email}?subject=${encodeURIComponent(t.waitlistSubject)}`,
          external: false
        };
  return {
    slug: 'fixa',
    path: '/fixa',
    name: 'Fixa',
    status: t.status[ACESSO],
    promise: t.promise,
    pitch: t.pitch,
    summary: t.summary,
    cta,
    steps: t.steps,
    facts: t.facts,
    languageNote: t.languageNote,
    cover: { src: '/assets/cases/fixa-iphone.webp', alt: t.coverAlt },
    seoDescription: t.seoDescription
  };
}

const products: Record<Locale, Product> = { pt: build('pt'), en: build('en') };

export function getProduct(locale: Locale): Product {
  return products[locale];
}

export function useProduct(): Product {
  return products[useLocale()];
}
