"use client"

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import NotebookPageListItems from '@/shared/view/components/notebookPageSpecific/ListItems.notebookComponent';
import { BrokenPaginatedListType } from '@/shared/domain/shared.types';
import combinePaginatedLists from '@/shared/lib/combinePaginatedLists';
import { recipeService } from '../../services/recipes.service.client';
import { useAuth } from '@/features/auth/providers/AuthProvider';
import RecipeFilterComponent from '../components/RecipeFilter.component';
import useServiceState from '@/shared/hooks/useServiceState';
import { LoadingProvider } from '@/shared/hooks/loadingContext';
import NotebookPage from '@/shared/view/pages/Notebook.page';

const groupSize = 5

export default function SearchRecipePage() {

   const { sessionStatus } = useAuth();

   const router = useRouter();
   const searchParams = useSearchParams();

   const title: string =  searchParams.get('title') || '';
   const ingredientIdListParam = searchParams.get('ingredientIdList');
   const category = (searchParams.get('category') || 'public') as "public" | "friends" | "personal";
   const ingredientIdList = useMemo(() => { return ingredientIdListParam ? ingredientIdListParam.split(',').map(Number) : [] }, [ingredientIdListParam] );
   const page: number = Number(searchParams.get('page')) || 1;

   useEffect(() => {
      if (sessionStatus === 'guest' && (category === 'friends' || category === 'personal')) { router.replace('/auth/login'); }
   },[sessionStatus]);

   const [notebookComponents, setNotebookComponents] = useState<BrokenPaginatedListType<React.ReactElement>>({ 
      list: [<RecipeFilterComponent />], 
      count: 1,
      firstItemIndex: 0
   });

   //* Fetch recipes form the server --> useSearchParams as a filter
   const recipeListState = useServiceState(async () => {

      const firstComponent = Math.max((page - 1) * 2, 1); //? index of the first component being added to notebookComponents
      const firstItem = (firstComponent - 1) * groupSize; //? index of the first user being grabbed from the server

      function getVisibilityList(): ('public' | 'private' | 'personal')[] {
         switch (category) {
            case 'public':
               if (sessionStatus === 'authenticated') { return ['public', 'private', 'personal']; }
               else { return ['public']; }
            case 'friends':
               return ['private', 'personal'];
            case 'personal':
               return ['personal']
            default:
               throw new Error('recipe/search was given an invalid category');
         }
      }

      const serverRecipes = await recipeService.search({
         title,
         visibilityList: getVisibilityList(),
         ingredientIdList,
         skip: firstItem,
         limit: (page === 1 ? groupSize : groupSize * 2)
      });

      let newComponents = []

      for (let i = 0; i < serverRecipes.list.length; i += groupSize) {
         const recipeList = serverRecipes.list.slice(i, i + groupSize);
         const itemList = recipeList.map((recipe) => { return { title: recipe.title, signedImageUrl: recipe.signedImageUrl, href: `/recipes/${ recipe._id }` } });
         newComponents.push(<NotebookPageListItems itemList={ itemList } defaultListSize={ groupSize } />);
      }

      setNotebookComponents((previous) => { return combinePaginatedLists(previous, { list: newComponents,  count: Math.ceil(serverRecipes.count / groupSize) + 1, firstItemIndex: firstComponent }) });

   }, [searchParams]);

   return (
      <LoadingProvider value={ recipeListState.status === "loading" } >
         <NotebookPage components={ notebookComponents } />
      </LoadingProvider>
   );
}