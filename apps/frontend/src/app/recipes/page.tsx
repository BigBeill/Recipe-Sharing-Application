import { verifySession } from "@/features/auth/server/session";
import SearchRecipePage from "@/features/recipes/view/pages/SearchRecipe.page";


export default async function SearchRecipe() {

   await verifySession();
   return <SearchRecipePage />;
}