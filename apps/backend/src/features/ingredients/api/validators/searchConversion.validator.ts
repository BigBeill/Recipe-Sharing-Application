import { t } from "elysia";
import { ValidatorIncomingPaginatedList } from "../../../../common/domain/validators/pagination.validator";

export const ValidatorIncomingIngredientsSearchConversionBody = t.Object({
   ...ValidatorIncomingPaginatedList.properties,
});