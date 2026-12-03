"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { clockRate, hawkingKelvin, HOLES, schwarzschildKm, tidalAtHorizon } from "@/lib/astro/blackhole";
import { AU_KM } from "@/lib/astro/bodies";
import { num, scientific, sig } from "@/lib/astro/format";
import { Lens } from "./lens";
import { Chips, Facts, Panel, Slider, Sources } from "./ui";

const PARTS = {
  horizonte: ["Horizonte de eventos", "A fronteira sem volta: de dentro dela nem a luz escapa. Não é uma superfície sólida."],
  foton: ["Anel de fótons", "A luz passa tão perto que dá voltas antes de escapar. Num buraco negro sem rotação, a esfera de fótons fica a 1,5 raio de Schwarzschild."],
  disco: ["Disco de acreção", "Gás em órbita que se aquece muito pelo atrito antes de cair. É o que brilha; o buraco negro em si não emite luz visível."],
  lente: ["Lente gravitacional", "A gravidade curva o caminho da luz, e por isso vemos a parte de trás do disco “dobrada” por cima e por baixo."],
  jatos: ["Jatos", "Alguns buracos negros que estão se alimentando lançam feixes de partículas quase à velocidade da luz, ao longo do eixo. Nem todos têm jatos."],
} as const;
type Part = keyof typeof PARTS;

function Picture({ part, jets }: { part: Part; jets: boolean }) {
  const hi = (p: Part) => (part === p ? 1 : 0.55);
  return (
    <svg viewBox="-180 -130 360 260" className="w-full rounded-xl bg-[#03050c]" role="img" aria-label="Representação artística de um buraco negro">
      <defs>
        <linearGradient id="d" x1="0" x2="1"><stop offset="0" stopColor="#fff7ed" /><stop offset="0.35" stopColor="#fb923c" /><stop offset="1" stopColor="#7c2d12" /></linearGradient>
        <linearGradient id="j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38bdf8" stopOpacity="0" /><stop offset="0.5" stopColor="#bae6fd" /><stop offset="1" stopColor="#38bdf8" stopOpacity="0" /></linearGradient>
        <filter id="s" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      {Array.from({ length: 80 }, (_, i) => <circle key={i} cx={((i * 137) % 360) - 180} cy={((i * 89) % 260) - 130} r={(i % 3) * 0.35 + 0.3} fill="#fff" opacity="0.5" />)}
      {jets && <polygon points="-3,0 -14,-130 14,-130 3,0 14,130 -14,130" fill="url(#j)" opacity={hi("jatos")} filter="url(#s)" />}
      <g fill="none" opacity={hi("lente")}>
        <path d="M -74 0 C -70 -92 70 -92 74 0" stroke="url(#d)" strokeWidth="15" filter="url(#s)" />
        <path d="M -62 0 C -56 66 56 66 62 0" stroke="url(#d)" strokeWidth="6" filter="url(#s)" />
      </g>
      <circle r="44" fill="#000" opacity="1" />
      <circle r="47" fill="none" stroke="#fed7aa" strokeWidth={part === "foton" ? 4 : 1.5} />
      {part === "horizonte" && <circle r="34" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" />}
      <g fill="none" opacity={part === "disco" ? 1 : 0.8}>
        <path d="M -155 0 C -120 38 120 38 155 0" stroke="url(#d)" strokeWidth="16" filter="url(#s)" />
        <path d="M -150 0 C -105 28 105 28 150 0" stroke="url(#d)" strokeWidth="5" />
      </g>
    </svg>
  );
}

const HISTORY = [
  ["1915", "Einstein publica a Relatividade Geral."],
  ["1916", "Karl Schwarzschild encontra a solução que descreve um buraco negro sem rotação."],
  ["Anos 1970", "Cygnus X-1 se firma como forte candidato a buraco negro."],
  ["2015", "O LIGO detecta ondas gravitacionais da fusão de dois buracos negros (anúncio em 2016)."],
  ["2019", "O Event Horizon Telescope divulga a primeira imagem da sombra de um buraco negro, M87*."],
  ["2020", "Nobel de Física para Penrose, Genzel e Ghez por pesquisas sobre buracos negros."],
  ["2022", "Divulgada a imagem de Sagittarius A*, no centro da Via Láctea."],
];

const MYTHS = [
  ["“Buraco negro suga tudo ao redor.”", "Longe dele, a gravidade é igual à de qualquer corpo com a mesma massa. É possível orbitá-lo."],
  ["“O Sol vai virar um buraco negro.”", "Não. Ele não tem massa para isso: deve terminar como anã branca."],
  ["“É um buraco, um túnel no espaço.”", "É uma região com muita massa concentrada. Túneis para outros lugares são só hipótese teórica ou ficção."],
  ["“Não dá para saber que existem.”", "Eles são detectados pelo movimento de estrelas, por raios X do gás quente, por ondas gravitacionais e por imagens de rádio."],
];

const size = (km: number) => (km < 1e6 ? `${sig(km, 3)} km` : km < AU_KM ? `${sig(km / 1e6, 3)} milhões de km` : `${sig(km / AU_KM, 3)} UA`);

export function BlackHole() {
  const [mass, setMass] = useState(10);
  const [part, setPart] = useState<Part>("horizonte");
  const [jets, setJets] = useState<"sim" | "nao">("sim");
  const [k, setK] = useState(3);
  const rs = schwarzschildKm(mass);
  const stellar = mass < 100;

  return (
    <div className="space-y-4">
      <Panel title="Veja a gravidade curvar a luz">
        <Lens />
        <p className="text-sm text-muted">O arco acima e abaixo da sombra é a parte de trás do disco, que a luz contorna. Um lado brilha mais porque ali o gás vem na nossa direção. Compare com “Sem (luz reta)”.</p>
      </Panel>

      <h2 className="pt-2 text-lg font-semibold">Anatomia</h2>
      <Card>
        <Picture part={part} jets={jets === "sim"} />
        <p className="mt-2 text-center text-xs text-muted">Ilustração. Não é uma simulação relativística nem está em escala.</p>
        <div className="mt-3 space-y-3">
          <Chips label="Parte destacada" value={part} onChange={setPart} options={(Object.keys(PARTS) as Part[]).map((p) => [p, PARTS[p][0]] as const)} />
          <Chips label="Jatos" value={jets} onChange={setJets} options={[["sim", "Com jatos"], ["nao", "Sem jatos"]]} />
          <p role="status" className="text-muted"><strong className="text-text">{PARTS[part][0]}.</strong> {PARTS[part][1]}</p>
        </div>
      </Card>

      <Panel title="Calcule o tamanho (valor calculado)">
        <Chips label="Exemplos" value={HOLES.find((h) => h.mass === mass)?.id ?? null} onChange={(id) => setMass(HOLES.find((h) => h.id === id)!.mass)}
          options={HOLES.map((h) => [h.id, h.name] as const)} />
        <Slider label="Massa" value={Math.log10(mass)} min={Math.log10(3)} max={10} step={0.01} onChange={(v) => setMass(Number((10 ** v).toPrecision(2)))}
          format={`${mass < 1e6 ? num(mass) : scientific(mass)} massas solares`} />
        <Facts items={[
          ["Raio de Schwarzschild", size(rs)],
          ["Diâmetro do horizonte", size(2 * rs)],
          ["Esfera de fótons (raio)", size(1.5 * rs)],
          ["Última órbita estável", size(3 * rs)],
          ["Classe", stellar ? "Estelar" : mass < 1e5 ? "Intermediário" : "Supermassivo"],
          ["Em relação à órbita da Terra", `${sig(rs / AU_KM, 2)} UA`],
        ]} />
      </Panel>

      <Panel title="O tempo perto do horizonte">
        <Slider label="Distância ao centro (em raios de Schwarzschild)" value={k} min={1.01} max={20} step={0.01} onChange={setK} format={`${num(k, 2)} rₛ`} />
        <p>Enquanto passa <strong>1 hora</strong> para alguém muito longe, passam cerca de <strong className="text-primary-2">{num(60 * clockRate(k), 1)} minutos</strong> num relógio mantido parado a essa distância.</p>
        <p className="text-sm text-muted">Calculado para um buraco negro sem rotação, com o relógio parado no lugar (o que exigiria foguetes muito potentes).</p>
      </Panel>

      <Panel title="E se você caísse nele?">
        <p className="text-sm text-muted">Usa a massa escolhida acima. A gravidade puxa seus pés mais que sua cabeça: é a força de maré.</p>
        <Facts items={[
          ["Esticamento no horizonte", tidalAtHorizon(mass) / 9.8 >= 0.01 ? `${sig(tidalAtHorizon(mass) / 9.8, 2)} × a gravidade da Terra` : "imperceptível"],
          ["O que acontece", tidalAtHorizon(mass) / 9.8 > 10 ? "Despedaçado antes de chegar" : tidalAtHorizon(mass) / 9.8 > 0.5 ? "Muito esticado" : "Cruzaria o horizonte inteiro"],
          ["Temperatura de Hawking (teórica)", `${scientific(hawkingKelvin(mass))} K`],
        ]} />
        <p className="text-sm text-muted">O esticamento é uma estimativa para 2 metros de altura. Mesmo cruzando o horizonte inteiro, não haveria volta. Para quem olha de longe, você pareceria cada vez mais lento e avermelhado, até sumir.</p>
      </Panel>

      <Panel title="E se estes corpos virassem buracos negros?">
        <Facts items={[
          ["Terra (raio do horizonte)", `${num(schwarzschildKm(3.003e-6) * 1e6, 1)} mm`],
          ["Júpiter", `${num(schwarzschildKm(9.55e-4) * 1000, 1)} m`],
          ["Sol", `${num(schwarzschildKm(1), 2)} km`],
        ]} />
        <p className="text-sm text-muted">É só um exercício de cálculo: nenhum deles tem como virar buraco negro.</p>
      </Panel>

      <Panel title="Imagem real: Sagittarius A*">
        <Image src="/galaxias/sgr-a.webp" alt="Anel alaranjado ao redor de uma sombra escura, observado em ondas de rádio" width={700} height={700} unoptimized className="mx-auto h-auto w-full max-w-sm rounded-xl" />
        <p className="text-sm text-muted">Observação em ondas de rádio, com cores atribuídas. Crédito: EHT Collaboration (CC BY 4.0), redimensionada.</p>
      </Panel>

      <Panel title="Linha do tempo">
        <ol className="space-y-3 border-l border-line pl-4">
          {HISTORY.map(([year, text]) => <li key={year}><strong className="text-primary-2">{year}</strong><p className="text-sm text-muted">{text}</p></li>)}
        </ol>
      </Panel>

      <Panel title="Mitos e verdades">
        {MYTHS.map(([myth, truth]) => (
          <details key={myth} className="rounded-xl border border-line px-3">
            <summary className="min-h-12 cursor-pointer py-3 font-semibold">{myth}</summary>
            <p className="pb-3 text-sm text-muted">{truth}</p>
          </details>
        ))}
      </Panel>

      <Button asChild className="w-full"><Link href="/desafios#buracos-negros">Testar o que aprendi (quiz de buracos negros)</Link></Button>

      <Panel title="Estelar e supermassivo">
        <p className="text-muted"><strong className="text-text">Estelares</strong> surgem do colapso de estrelas muito massivas. <strong className="text-text">Supermassivos</strong> têm de milhões a bilhões de massas solares e ficam no centro de grandes galáxias; como cresceram tanto ainda é tema de pesquisa. Um buraco negro não “suga tudo”: longe dele, sua gravidade age como a de qualquer objeto de mesma massa.</p>
      </Panel>

      <Sources
        notes={["A visão em tempo real ignora a rotação do buraco negro e simplifica a emissão do disco.", "Fórmulas para buraco negro sem rotação e sem carga (Schwarzschild). Buracos negros reais giram.", "Massas dos exemplos são estimativas publicadas."]}
        links={[["NASA Science — Black Holes", "https://science.nasa.gov/universe/black-holes/"], ["Event Horizon Telescope", "https://eventhorizontelescope.org/"]]}
      />
    </div>
  );
}
