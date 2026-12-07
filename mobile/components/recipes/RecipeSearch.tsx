import SearchField from "../ui/SearchField";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function RecipeSearch(props: Props) {
  return <SearchField {...props} placeholderKey="recipes.search" />;
}
