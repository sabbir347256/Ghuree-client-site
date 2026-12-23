import ListingDetails from "@/components/listing/ListingDetails";

export default async function Page(props) {
  const params = await props.params;
  const id = await params.id;
  return <ListingDetails id={id} />;
}
