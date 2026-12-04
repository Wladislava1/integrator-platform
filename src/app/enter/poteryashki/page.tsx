import { redirect } from "next/navigation";
import { getAuthToken, getCurrentUser } from "@/lib/auth";
import { entryUrl, lookupLostPets, LostPetsError, openLostPets, profileFromUser } from "@/lib/lostPets";
import { saveProductLink } from "@/lib/store";

export default async function EnterPoteryashkiPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/enter/poteryashki");

  const profile = profileFromUser(user);
  const token = (await getAuthToken()) ?? "";
  try {
    const match = await lookupLostPets(profile.email, profile.svyaz_id);
    const email = match.found ? match.email : profile.email;
    const code = await openLostPets({ ...profile, email }, !match.found, token);
    if (!code) {
      return <Unavailable />;
    }
    await saveProductLink(user.id, email);
    redirect(entryUrl(code));
  } catch (error) {
    if (error instanceof LostPetsError) return <Unavailable message={error.message} />;
    throw error;
  }
}

function Unavailable({ message = "Потеряшки сейчас недоступны. Запустите приложение и попробуйте ещё раз." }) {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Не удалось открыть Потеряшки</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">{message}</p>
    </main>
  );
}