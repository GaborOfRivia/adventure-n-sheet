import {activeHero,chooseHero,syncHero} from "@/lib/accountHeroes";
import {getOnlineAuthClient} from "@/lib/onlineAuthClient";
import {useState} from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { DiceAnimationOverlay } from "../components/DiceAnimationOverlay";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Az oldal nem található</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A keresett oldal nem létezik, vagy áthelyezték.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Vissza a főoldalra
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Az oldal betöltése nem sikerült
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Váratlan hiba történt. Frissítsd az oldalt, vagy térj vissza a főoldalra.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Újrapróbálás
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Vissza a főoldalra
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "D&D 5e Karakterlap" },
      {
        name: "description",
        content: "D&D 5e (2024) karakterlap Owlbear Rodeo-hoz, automatikus 3D kockadobással.",
      },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "D&D 5e Karakterlap" },
      {
        property: "og:description",
        content: "D&D 5e (2024) karakterlap Owlbear Rodeo-hoz, automatikus 3D kockadobással.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Lora:ital,wght@0,400;0,500;1,500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="hu">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <>
        <Outlet />
        <CharacterSync />
        <DiceAnimationOverlay />
      </>
    </QueryClientProvider>
  );
}

function CharacterSync(){
  const [,render]=useState(0);
  useEffect(()=>{
    const refresh=()=>render(n=>n+1);
    const warn=(e:BeforeUnloadEvent)=>{if(activeHero()?.dirty){e.preventDefault();e.returnValue=true;}};
    const sub=getOnlineAuthClient()?.auth.onAuthStateChange((event,session)=>{
      const item=activeHero();
      if(item&&(event==="SIGNED_OUT"||session?.user.id!==item.owner_id)){
        chooseHero(null);
        window.location.reload();
      }
    });
    window.addEventListener("ans-sheet-sync",refresh);
    window.addEventListener("beforeunload",warn);
    return ()=>{
      sub?.data.subscription.unsubscribe();
      window.removeEventListener("ans-sheet-sync",refresh);
      window.removeEventListener("beforeunload",warn);
    };
  },[]);
  const item=activeHero();
  if(!item?.dirty)return null;
  return <aside role="status" style={{position:"fixed",bottom:12,right:12,zIndex:99999,maxWidth:"90vw",padding:"10px 16px",background:"#191524",color:"#f6deb3",border:"1px solid #b78a51",borderRadius:10}}>
    {item.error||"Mentés…"}
    {item.error&&<> <button type="button" onClick={()=>void syncHero()}>Újra</button>
    {" · "}<button type="button" onClick={()=>{
      const a=document.createElement("a");
      a.href=URL.createObjectURL(new Blob([JSON.stringify(item.sheet)],{type:"application/json"}));
      a.download="karakter.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }}>Másolat letöltése</button>
    {" · "}<button type="button" onClick={()=>{if(confirm("Elveted a nem mentett módosításokat?"))chooseHero(null),window.location.reload();}}>Elvetés</button></>}
  </aside>;
}
