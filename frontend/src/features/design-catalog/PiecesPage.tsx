import { useState, type ReactNode } from 'react'

import { FridgeSurface } from '@/components/fridge/FridgeSurface'
import { HangTag } from '@/components/fridge/HangTag'
import { LabelField } from '@/components/fridge/LabelField'
import { LinedPaper } from '@/components/fridge/LinedPaper'
import { Magnet } from '@/components/fridge/Magnet'
import { MagnetNumber } from '@/components/fridge/MagnetNumber'
import { MAGNETS, type MagnetKind } from '@/components/fridge/magnets'
import { Note } from '@/components/fridge/Note'
import { Penguin } from '@/components/fridge/Penguin'
import { PressButton } from '@/components/fridge/PressButton'
import { StepDots } from '@/components/fridge/StepDots'
import { Stepper } from '@/components/fridge/Stepper'
import { Sticker } from '@/components/fridge/Sticker'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { TearOff } from '@/components/fridge/TearOff'
import { Voucher } from '@/components/fridge/Voucher'

/*
 * The box of pieces, at /design/pieces, in development builds only.
 *
 * A working catalogue, not product UI: it is where a piece is looked at in every state while
 * it is built or changed, so the sample copy here is written straight in Portuguese rather
 * than through the translation bundles. The route is not registered in production builds
 * (see AppRouter), so no customer ever reaches it.
 */
function Row({ title, why, children }: { title: string; why: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-16 gap-y-6 border-b-2 border-dashed border-[var(--fr-hinge)] py-12 grid-cols-[minmax(0,1fr)] md:grid-cols-[280px_minmax(0,1fr)]">
      <div>
        <h2 className="text-[28px] font-bold leading-tight">{title}</h2>
        <p className="mt-2 text-lg leading-relaxed">{why}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-10 gap-y-12 pt-6">{children}</div>
    </section>
  )
}

export function PiecesPage() {
  const [portions, setPortions] = useState(2)
  const [reply, setReply] = useState('')
  const [search, setSearch] = useState('frango')
  const [torn, setTorn] = useState<string>()
  return (
    <FridgeSurface className="min-h-screen px-6 py-10 md:px-24">
      <TapeTitle>
        <Tape print>Caixa de peças</Tape>
        <Tape tone="act" print>
          toda tela é feita só com isto
        </Tape>
      </TapeTitle>

      <Row
        title="Fita"
        why="A situação em uma frase, sempre o título da tela. Preta conta o fato, vermelha pede ação, verde comemora."
      >
        <TapeTitle level={2}>
          <Tape>Leo está 15 pontos na frente</Tape>
          <Tape tone="act">um treino hoje empata</Tape>
        </TapeTitle>
        <TapeTitle level={2}>
          <Tape tone="cheer">você passou o Leo</Tape>
        </TapeTitle>
      </Row>

      <Row
        title="Ímã de número"
        why="Só pontos. Nunca calorias ou peso, para o placar ser reconhecido de longe."
      >
        <MagnetNumber value={145} label="Você, 145 pontos" />
        <MagnetNumber value={160} label="Leo, 160 pontos" offset={2} />
        <MagnetNumber value={25} size="sm" offset={1} />
      </Row>

      <Row
        title="Papel pautado"
        why="Listas. O que se soma fica à direita e o total vai em vermelho de caneta, separado."
      >
        <div className="w-80">
          <LinedPaper
            title="Comi hoje"
            items={[
              { label: 'arroz, feijão e frango', value: '620' },
              { label: 'banana com aveia', value: '221', fresh: true },
            ]}
            total={['deu 841', 'cabem 824']}
          />
        </div>
        <div className="w-80">
          <LinedPaper
            title="Comi hoje"
            items={[]}
            empty="nada ainda"
            total={['deu 0', 'cabem 1.665']}
          />
        </div>
      </Row>

      <Row
        title="Recado"
        why="O que uma pessoa fala pra outra. Amarelo é do par, rosa é seu, branco é da própria geladeira: avisos e erros."
      >
        <div className="w-72">
          <Note tone="partner" signature="Leo, 18h20" tilt={-1.5}>
            <p>Corri 5,2 km hoje e passei na tua frente.</p>
          </Note>
        </div>
        <div className="w-56">
          <Note tone="mine" tilt={2}>
            <p>Exibido!</p>
          </Note>
        </div>
        <div className="w-72">
          <Note tilt={-0.8}>
            <p>Fiquei sem internet.</p>
            <div className="mt-4">
              <PressButton>Ligar de novo</PressButton>
            </div>
          </Note>
        </div>
      </Row>

      <Row
        title="Botões"
        why="Três e só três. Cheio para a ação da tela, adesivo para escolher, etiqueta para abrir."
      >
        <PressButton>Comi</PressButton>
        <PressButton disabled>Desligado</PressButton>
        {['Mandou bem', 'Exibido'].map((r, i) => (
          <Sticker
            key={r}
            tilt={i ? 1 : -1.5}
            pressed={reply === r}
            onClick={() => setReply(reply === r ? '' : r)}
          >
            {r}
          </Sticker>
        ))}
        <HangTag>Abrir a porta</HangTag>
        <div className="w-80">
          <Sticker
            hint="Comer um pouco menos do que gasta"
            pressed={reply === 'peso'}
            onClick={() => setReply(reply === 'peso' ? '' : 'peso')}
          >
            Perder peso
          </Sticker>
        </div>
      </Row>

      <Row
        title="Campo e quantidade"
        why="Escrever é digitar na rotuladora. Quantidade é na medida de casa: grama só para quem pedir."
      >
        <LabelField label="procurar" value={search} onChange={setSearch} />
        <LabelField label="peso" unit="kg" inputMode="decimal" value="68" onChange={() => {}} />
        <Stepper value={portions} unit={['concha', 'conchas']} onChange={setPortions} />
      </Row>

      <Row
        title="Pontos de passo"
        why="Quanto falta numa sequência de perguntas. O atual é maior; o nome diz o passo em palavras."
      >
        <StepDots step={3} total={9} />
      </Row>

      <Row
        title="Tirinhas"
        why="Uma escolha que se faz uma vez por dia. A tirinha cai, e só então o app registra."
      >
        <div className="w-72">
          <TearOff
            title={torn ? 'Treino feito!' : 'Treinou hoje?'}
            text={torn ? 'Valeu 15 pontos.' : 'Arranque a sua tirinha. Vale 15 pontos.'}
            options={[
              { value: 'corrida', label: 'corrida' },
              { value: 'musculacao', label: 'musculação' },
              { value: 'caminhada', label: 'caminhada' },
              { value: 'bicicleta', label: 'bicicleta' },
            ]}
            taken={torn}
            onTear={setTorn}
          />
        </div>
      </Row>

      <Row
        title="Ímãs"
        why="Seguram os papéis e são as conquistas. O apagado é o que falta ganhar."
      >
        {(Object.keys(MAGNETS) as MagnetKind[]).map((k, i) => (
          <Magnet key={k} kind={k} size={68} label={k} earned={i < 6} />
        ))}
        <Penguin />
        <Voucher title="Vale um jantar" detail="pago por quem perder" />
      </Row>

      <Row title="Mão leve" why="O que impede a geladeira de virar bagunça.">
        <ul className="list-disc space-y-2 pl-6 text-xl">
          <li>Papel torto no máximo 3 graus. A própria peça corta o que passar.</li>
          <li>No máximo seis coisas em cada metade da porta.</li>
          <li>Nada se mexe sozinho: só quando alguém toca.</li>
          <li>Dentro da geladeira e nas listas, tudo reto.</li>
        </ul>
      </Row>
    </FridgeSurface>
  )
}
