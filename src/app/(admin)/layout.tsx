// import { Suspense } from "react";
// import { Toaster } from "sonner";
// import { Logo } from "@/components/layout/logo";
// import { MobileNav } from "@/components/layout/mobile-nav";
// import { Sidebar } from "@/components/layout/sidebar";
// import { UserMenu } from "@/components/layout/user-menu";
// import { ReduxProvider } from "@/components/providers/redux-provider";
// import { HOME_AFTER_LOGIN } from "@/config/routes";

// export default async function AdminLayout({ children }: { children: React.ReactNode }) {
//   return (
//     <ReduxProvider>
//       <div className="flex min-h-screen bg-canvas">
//         <Sidebar />

//         <div className="flex min-w-0 flex-1 flex-col">
//           <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface px-4 sm:px-6 md:justify-end">
//             <div className="md:hidden">
//               <Logo linkTo={HOME_AFTER_LOGIN} />
//             </div>
//             <Suspense fallback={<div className="h-9 w-40 animate-pulse rounded-lg bg-hover" />}>
//               <UserMenu />
//             </Suspense>
//           </header>

//           <MobileNav />

//           <main className="flex-1 p-3 pb-20 sm:p-4 md:p-5 md:pb-5">
//             {children}
//           </main>
//         </div>

//         <Toaster position="top-center" richColors closeButton />
//       </div>
//     </ReduxProvider>
//   );
// }



import { Suspense } from "react";
import { Toaster } from "sonner";
import { Logo } from "@/components/layout/logo";
import { MobileLogout } from "../../components/layout/mobile-logout";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { UserMenu } from "@/components/layout/user-menu";
import { ReduxProvider } from "@/components/providers/redux-provider";
import { HOME_AFTER_LOGIN } from "@/config/routes";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider>
      <div className="flex min-h-screen bg-canvas">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface px-4 sm:px-6 md:justify-end">
            <div className="md:hidden">
              <Logo linkTo={HOME_AFTER_LOGIN} />
            </div>

            <div className="flex items-center gap-2">
              <Suspense fallback={<div className="h-9 w-40 animate-pulse rounded-lg bg-hover" />}>
                <UserMenu />
              </Suspense>
              <MobileLogout />
            </div>
          </header>

          <MobileNav />

          <main className="flex-1 p-3 pb-24 sm:p-4 sm:pb-24 md:p-5 md:pb-5">
            {children}
          </main>
        </div>

        <Toaster position="top-center" richColors closeButton />
      </div>
    </ReduxProvider>
  );
}