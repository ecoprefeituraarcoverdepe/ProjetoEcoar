import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EcoarLogo } from "@/components/EcoarLogo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { levelFor, activities as mockActivities, ranking as mockRanking, rewards as mockRewards, networkPlaces as mockNetworkPlaces } from "@/lib/mock-data";
import { Home, Calendar, Trophy, Map as MapIcon, Gift, History, UserRound, LogOut, Search, Bell, Sprout, MapPin, ArrowRight, PlayCircle, Award, TreePine } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import vEquipe from "@/assets/visita-equipe.jpg";
import { api } from "@/lib/api";

export const Route = createFileRoute("/painel")({
  head: () => ({ meta: [{ title: "Painel — ECOAR" }] }),
  component: Painel,
});

type Section = "inicio" | "atividades" | "ranking" | "rede" | "recompensas" | "videos" | "historico" | "perfil";

function Painel() {
  const navigate = useNavigate();
  const [section, setSection] = useState<Section>("inicio");

  // Estados para guardar os dados reais
  const [profile, setProfile] = useState<any>(null);
  const [atividadesReais, setAtividadesReais] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    // Resgata o usuário salvo no login
    const emailSalvo = localStorage.getItem("ecoar_email");
    if (!emailSalvo) {
      // Se não tem login, manda pro início
      navigate({ to: "/" });
      return;
    }

    // Define o perfil provisório baseado no login
    setProfile({
      nome: emailSalvo.split("@")[0],
      sementes: 150, // Quando criar a tabela de saldo no C#, puxamos daqui
      nivel: "Broto"
    });

    // Busca as atividades do C#
    api.getActivities()
        .then(dadosDoCSharp => {
          // O C# retorna { nome, categoria, vagas... }, o React espera { title, category, capacity... }
          // Aqui fazemos a tradução dos campos
          const atividadesFormatadas = dadosDoCSharp.map((a: any) => ({
            id: a.id,
            status: a.status,
            category: a.categoria,
            title: a.nome,
            description: a.descricao || "Sem descrição",
            date: a.data || "Em breve",
            location: a.local || "Arcoverde",
            raiz: a.sementes,
            enrolled: a.inscritos,
            capacity: a.vagas
          }));
          setAtividadesReais(atividadesFormatadas);
        })
        .catch(erro => console.error("Erro ao buscar API:", erro))
        .finally(() => setCarregando(false));
  }, []);

  const myRaiz = profile?.sementes ?? 0;
  const myLevel = levelFor(myRaiz);

  async function logout() {
    api.logout(); // Limpa o token e os dados
    localStorage.removeItem("ecoar_email");
    localStorage.removeItem("ecoar_id");
    navigate({ to: "/" });
  }

  const nav: { id: Section; label: string; icon: any }[] = [
    { id: "inicio", label: "Início", icon: Home },
    { id: "atividades", label: "Atividades", icon: Calendar },
    { id: "ranking", label: "Ranking", icon: Trophy },
    { id: "rede", label: "Rede ECOAR", icon: MapIcon },
    { id: "recompensas", label: "Recompensas", icon: Gift },
    { id: "videos", label: "Vídeos", icon: PlayCircle },
    { id: "historico", label: "Histórico", icon: History },
    { id: "perfil", label: "Meu Perfil", icon: UserRound },
  ];

  if (carregando) return <div className="flex h-screen items-center justify-center">Carregando dados da Prefeitura...</div>;

  return (
      <div className="flex min-h-screen bg-secondary/30">
      {/* O menu lateral (aside) e o cabeçalho (header) continuam iguais ao seu código original */}
        {/* ... */}

        {/* Main */}
        <main className="flex-1">
        {/* ... (mantenha o header igual) ... */}

          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          {/* Note que agora passamos as "atividadesReais" como propriedades (props) para os componentes */}
            {section === "inicio" && <Inicio name={profile?.nome} raiz={myRaiz} levelName={myLevel.name} setSection={setSection} atividades={atividadesReais} />}
            {section === "atividades" && <AtividadesView atividades={atividadesReais} />}

            {/* Os outros continuam normais */}
            {section === "ranking" && <RankingView />}
            {section === "rede" && <RedeView />}
            {section === "recompensas" && <RecompensasView raiz={myRaiz} />}
            {section === "videos" && <VideosView />}
            {section === "historico" && <HistoricoView />}
            {section === "perfil" && <PerfilView name={profile?.nome} email={localStorage.getItem("ecoar_email") || ""} raiz={myRaiz} />}
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, action }: any) {
  return (
    <Card className="p-5 border-border/60 hover:shadow-soft transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft"><Icon className="h-5 w-5 text-primary" /></div>
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold text-foreground">{value}</p>
      {action && <button className="mt-3 text-xs font-bold text-primary hover:underline">{action} →</button>}
    </Card>
  );
}

function Inicio({ name, raiz, levelName, setSection, atividades }: any) {
  const max = 500;
  const progress = Math.min(100, (raiz / max) * 100);
  return (
      <div className="space-y-6">
      {/* ... (O topo dos cards continua igual) ... */}

        <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-border/60">
          <div className="flex items-center justify-between border-b border-border px-6 py-5">
            <h3 className="font-display text-lg font-bold">Próximas atividades</h3>
            <button onClick={() => setSection("atividades")} className="text-sm font-bold text-primary hover:underline">Ver todas →</button>
          </div>
          <div className="divide-y divide-border">
            {/* AQUI ESTÁ A MÁGICA: Mapeando os dados do C# */}
            {atividades.slice(0, 5).map((a: any) => (
                <div key={a.id} className="flex items-center gap-4 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft"><Calendar className="h-5 w-5 text-primary" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="border-primary/30 text-[10px] font-bold uppercase">{a.category}</Badge>
                    <span className="text-xs text-muted-foreground">{a.date}</span>
                  </div>
                  <p className="mt-1 truncate font-semibold">{a.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{a.location}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-extrabold text-primary">+{a.raiz} sementes</p>
                  <p className="text-xs text-muted-foreground">{a.enrolled}/{a.capacity}</p>
                </div>
                <Button size="sm" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold">Inscrever-se</Button>
              </div>
            ))}
            {atividades.length === 0 && <p className="p-5 text-muted-foreground text-center">Nenhuma atividade encontrada no banco de dados.</p>}
          </div>
        </Card>

          {/* ... (O resto da tela Inicio continua igual) ... */}
      </div>
    </div>
  );
}

function AtividadesView({ atividades }: any) {
  return (
      <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Atividades</h1><p className="mt-1 text-muted-foreground">Inscreva-se, participe, acumule sementes.</p></div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {/* Mapeando do prop que veio do C# */}
        {atividades.map((a: any) => {
          const lotado = a.enrolled >= a.capacity;
          const pct = (a.enrolled / a.capacity) * 100;
          return (
              <Card key={a.id} className="overflow-hidden border-border/60 transition-all hover:-translate-y-1 hover:shadow-elegant">
              {/* ... (O interior do card continua igual ao seu original) ... */}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function RankingView() {
  const [a1, a2, a3, ...rest] = mockRanking;
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Ranking ECOAR</h1><p className="mt-1 text-muted-foreground">A sua participação ecoa no território.</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        {[a2, a1, a3].map((r: any, i: number) => {
          const order = i === 1 ? "md:scale-110 md:-translate-y-3" : "";
          return (
            <Card key={r.pos} className={`relative overflow-hidden border-border/60 p-6 text-center ${order}`}>
              <div className="absolute inset-x-0 top-0 h-1 ecoar-gradient" />
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full ecoar-gradient text-2xl font-extrabold text-primary-foreground shadow-elegant">{r.name[0]}</div>
              <p className="mt-2 font-display text-2xl font-extrabold text-primary">{r.pos}º</p>
              <p className="mt-1 font-bold">{r.name}</p>
              <p className="text-xs text-muted-foreground">{r.level}</p>
              <p className="mt-2 font-display text-lg font-extrabold">{r.raiz} <span className="text-xs text-muted-foreground">sementes</span></p>
            </Card>
          );
        })}
      </div>
      <Card className="border-border/60 overflow-hidden">
        <div className="divide-y divide-border">
          {rest.map((r: any) => (
            <div key={r.pos} className={`flex items-center gap-4 px-6 py-4 ${r.you ? "bg-primary-soft" : ""}`}>
              <span className="w-6 text-center font-display text-lg font-extrabold text-muted-foreground">{r.pos}</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{r.name[0]}</div>
              <div className="flex-1">
                <p className={`font-semibold ${r.you ? "text-primary" : ""}`}>{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.level}</p>
              </div>
              <p className="font-display text-base font-extrabold">{r.raiz} <span className="text-xs text-muted-foreground">sementes</span></p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function RedeView() {
  const cats = ["Hortas", "Cozinhas", "Produtores", "Pontos de Troca", "Ações Sociais"] as const;
  const [active, setActive] = useState<typeof cats[number]>("Hortas");
  const filtered = mockNetworkPlaces.filter((p: any) => p.category === active);
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Rede ECOAR</h1><p className="mt-1 text-muted-foreground">Conheça os espaços e iniciativas que transformam Arcoverde.</p></div>
      <div className="flex flex-wrap gap-2">
        {cats.map(c => (
          <button key={c} onClick={() => setActive(c)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${active === c ? "bg-primary text-primary-foreground shadow-elegant" : "bg-card border border-border text-muted-foreground hover:border-primary hover:text-primary"}`}>
            {c} <span className="ml-1 text-xs opacity-70">{mockNetworkPlaces.filter((p: any) => p.category === c).length}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p: any) => (
          <Card key={p.id} className="border-border/60 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft"><MapPin className="h-5 w-5 text-primary" /></div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold">{p.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{p.address}</p>
                <a href={p.mapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">Abrir no Google Maps →</a>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function RecompensasView({ raiz }: { raiz: number }) {
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Recompensas</h1><p className="mt-1 text-muted-foreground">Troque suas sementes por benefícios reais. Saldo atual: <strong className="text-primary">{raiz} sementes</strong></p></div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {mockRewards.map((r: any) => {
          const ok = raiz >= r.cost;
          return (
            <Card key={r.id} className="border-border/60 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft"><Gift className="h-6 w-6 text-primary" /></div>
              <h3 className="mt-4 font-display text-lg font-bold">{r.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>
              <div className="mt-5 flex items-center justify-between">
                <p className="font-display text-xl font-extrabold text-primary">{r.cost} <span className="text-xs text-muted-foreground font-semibold">sementes</span></p>
                <Button disabled={!ok} className={`rounded-full font-semibold ${ok ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""}`}>{ok ? "Resgatar" : "Insuficiente"}</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function VideosView() {
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Vídeos da Rede</h1><p className="mt-1 text-muted-foreground">Registros das ações ECOAR no território arcoverdense.</p></div>
      <Card className="overflow-hidden border-border/60 shadow-elegant">
        <video controls preload="metadata" poster={vEquipe} className="w-full">
          <source src="/videos/ecoar-visita.mp4" type="video/mp4" />
        </video>
        <div className="p-6">
          <p className="font-display text-xl font-bold">Visita à Associação Cultural Raízes do Sertão</p>
          <p className="mt-1 text-sm text-muted-foreground">Articulação técnica e escuta com lideranças culturais de Arcoverde-PE.</p>
        </div>
      </Card>
    </div>
  );
}

function HistoricoView() {
  const items = [
    { d: "07 mai 2026", t: "Feira de Reciclagem", r: 20 },
    { d: "02 mai 2026", t: "Mutirão Praça Universitária", r: 20 },
    { d: "28 abr 2026", t: "Oficina de Compostagem", r: 15 },
    { d: "20 abr 2026", t: "Distribuição Cesta Agroecológica", r: 10 },
    { d: "15 abr 2026", t: "Colheita Comunitária", r: 25 },
  ];
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Histórico</h1><p className="mt-1 text-muted-foreground">Sua linha do tempo de sementes.</p></div>
      <Card className="divide-y divide-border border-border/60">
        {items.map((i, k) => (
          <div key={k} className="flex items-center justify-between p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft"><Sprout className="h-5 w-5 text-primary" /></div>
              <div><p className="font-semibold">{i.t}</p><p className="text-xs text-muted-foreground">{i.d}</p></div>
            </div>
            <p className="font-display text-lg font-extrabold text-primary">+{i.r} sementes</p>
          </div>
        ))}
      </Card>
    </div>
  );
}

function PerfilView({ name, email, raiz }: { name: string; email: string; raiz: number }) {
  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-4xl font-extrabold">Meu Perfil</h1><p className="mt-1 text-muted-foreground">Suas informações e conquistas.</p></div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6 border-border/60">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full ecoar-gradient text-2xl font-extrabold text-primary-foreground shadow-elegant">{name?.[0]}</div>
            <div>
              <p className="font-display text-2xl font-extrabold">{name}</p>
              <p className="text-muted-foreground">{email}</p>
            </div>
          </div>
          <div className="mt-8 space-y-4">
            <div className="flex justify-between border-b border-border pb-4">
              <p className="font-semibold text-muted-foreground">Saldo Total</p>
              <p className="font-display text-lg font-extrabold text-primary">{raiz} sementes</p>
            </div>
            <div className="flex justify-between border-b border-border pb-4">
              <p className="font-semibold text-muted-foreground">Nível Atual</p>
              <p className="font-display text-lg font-extrabold text-primary">{levelFor(raiz).name}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6 border-border/60">
          <h3 className="font-display text-xl font-bold">Conquistas</h3>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { l: "Pioneiro", i: Award },
              { l: "Colhedor", i: Sprout },
              { l: "Guardião", i: TreePine },
            ].map((c, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary shadow-inner"><c.i className="h-7 w-7" /></div>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{c.l}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
