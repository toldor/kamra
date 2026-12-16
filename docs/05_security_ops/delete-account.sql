-- Deletes the accounts listed in the temporary table accounts_to_delete(email), with their households and every row
-- of those households (privacy_licensing.md: deletion on request; deploy_runbook.md: test accounts, UAT accounts).
--
-- A single DELETE FROM "AspNetUsers" is not enough (V-111): PostgreSQL runs the household's cascades one branch at a
-- time, so when the household's own ingredient is used in its own recipe, the NO ACTION key RecipeIngredients ->
-- Ingredients fails before the recipe branch has removed the line. Hence the order: the rows that point at
-- ingredients, pantry items, cookings and recipes first, the ingredients after them, the account (and with it the
-- household) last.
--
-- Run it in one transaction, after creating the list, as deploy_runbook.md shows:
--   CREATE TEMP TABLE accounts_to_delete (email text) ON COMMIT DROP;
--   INSERT INTO accounts_to_delete VALUES ('teszt_1@pelda.hu');
-- The test: RecipesApiTests.The_account_deletion_script_removes_a_household_whose_own_ingredient_is_in_its_own_recipe.

CREATE TEMP TABLE households_to_delete ON COMMIT DROP AS
SELECT h."Id"
FROM "Households" h
JOIN "AspNetUsers" u ON u."Id" = h."OwnerUserId"
WHERE lower(u."Email") IN (SELECT lower(email) FROM accounts_to_delete);

DELETE FROM "StockMovements" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "ShoppingSuggestions" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "ItemProposals" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "Cookings" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "RecipeArchives" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "Recipes" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "ShoppingListItems" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "IngredientMinimums" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "PantryItems" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "Ingredients" WHERE "HouseholdId" IN (SELECT "Id" FROM households_to_delete);
DELETE FROM "AspNetUsers" WHERE lower("Email") IN (SELECT lower(email) FROM accounts_to_delete) RETURNING "Email";
