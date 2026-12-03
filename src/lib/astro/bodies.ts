// Planetas e Lua: NASA/NSSDC Planetary Fact Sheet (métrico). Sol: raio nominal IAU 2015.
export type Planet = {
  id: string; name: string; diameterKm: number; massKg: number; gravity: number; tempC: number;
  distanceMkm: number; periodDays: number; rotationHours: number; tiltDeg: number;
  type: string; composition: string; features: string;
};

export const PLANETS: Planet[] = [
  { id: "mercurio", name: "Mercúrio", diameterKm: 4879, massKg: 3.30e23, gravity: 3.7, tempC: 167, distanceMkm: 57.9, periodDays: 88.0, rotationHours: 1407.6, tiltDeg: 0.034, type: "Rochoso",
    composition: "Grande núcleo de ferro, manto e crosta de silicatos.", features: "Menor planeta e mais próximo do Sol. Praticamente sem atmosfera, tem grande variação entre as temperaturas do dia e da noite." },
  { id: "venus", name: "Vênus", diameterKm: 12104, massKg: 4.87e24, gravity: 8.9, tempC: 464, distanceMkm: 108.2, periodDays: 224.7, rotationHours: -5832.5, tiltDeg: 177.4, type: "Rochoso",
    composition: "Rochoso, com núcleo metálico. Atmosfera densa, principalmente de dióxido de carbono.", features: "Planeta mais quente, por causa do intenso efeito estufa. Gira no sentido contrário ao da maioria dos planetas." },
  { id: "terra", name: "Terra", diameterKm: 12756, massKg: 5.97e24, gravity: 9.8, tempC: 15, distanceMkm: 149.6, periodDays: 365.2, rotationHours: 23.9, tiltDeg: 23.4, type: "Rochoso",
    composition: "Núcleo de ferro e níquel, manto e crosta de silicatos. Atmosfera de nitrogênio e oxigênio.", features: "Tem água líquida na superfície e é o único lugar onde se conhece vida." },
  { id: "marte", name: "Marte", diameterKm: 6792, massKg: 6.42e23, gravity: 3.7, tempC: -65, distanceMkm: 228.0, periodDays: 687.0, rotationHours: 24.6, tiltDeg: 25.2, type: "Rochoso",
    composition: "Rochoso, rico em óxidos de ferro na superfície. Atmosfera fina de dióxido de carbono.", features: "Tem calotas polares, o vulcão Olympus Mons e sinais de água líquida no passado. Possui duas luas." },
  { id: "jupiter", name: "Júpiter", diameterKm: 142984, massKg: 1.898e27, gravity: 23.1, tempC: -110, distanceMkm: 778.5, periodDays: 4331, rotationHours: 9.9, tiltDeg: 3.1, type: "Gigante gasoso",
    composition: "Principalmente hidrogênio e hélio.", features: "Maior planeta. A Grande Mancha Vermelha é uma tempestade observada há séculos." },
  { id: "saturno", name: "Saturno", diameterKm: 120536, massKg: 5.68e26, gravity: 9.0, tempC: -140, distanceMkm: 1432.0, periodDays: 10747, rotationHours: 10.7, tiltDeg: 26.7, type: "Gigante gasoso",
    composition: "Principalmente hidrogênio e hélio. Anéis formados sobretudo por partículas de gelo.", features: "Tem o sistema de anéis mais visível. Sua densidade média é menor que a da água." },
  { id: "urano", name: "Urano", diameterKm: 51118, massKg: 8.68e25, gravity: 8.7, tempC: -195, distanceMkm: 2867.0, periodDays: 30589, rotationHours: -17.2, tiltDeg: 97.8, type: "Gigante de gelo",
    composition: "Água, amônia e metano sob alta pressão, envoltos em hidrogênio e hélio.", features: "Seu eixo é tão inclinado que o planeta orbita praticamente deitado." },
  { id: "netuno", name: "Netuno", diameterKm: 49528, massKg: 1.02e26, gravity: 11.0, tempC: -200, distanceMkm: 4515.0, periodDays: 59800, rotationHours: 16.1, tiltDeg: 28.3, type: "Gigante de gelo",
    composition: "Água, amônia e metano sob alta pressão, envoltos em hidrogênio e hélio.", features: "Planeta mais distante do Sol, com alguns dos ventos mais rápidos do Sistema Solar." },
];

export const SUN = { diameterKm: 1_391_400, massKg: 1.989e30 };
export const AU_KM = 149_597_870.7; // definição da IAU (2012)
export const SOLAR_RADIUS_KM = 695_700;

// Escalas apenas visuais: comprimem tamanhos e distâncias para caber na tela.
export const displayRadius = (diameterKm: number) => 0.25 * (diameterKm / 12756) ** 0.45;
export const displayOrbit = (distanceMkm: number) => 1 + 3 * Math.sqrt(distanceMkm / 149.6);
export const orbitAngle = (index: number, periodDays: number, days: number) =>
  index * 2.4 + (2 * Math.PI * days) / periodDays; // posições iniciais arbitrárias
