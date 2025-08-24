import Header from "@/components/Page-components/Header";
import Testpage from "@/components/Page-components/Test-page";

export default function Home() {
  return (
    <>
      <Header />
      <div className="flex justify-center items-center">
         <Testpage/>
       </div>
    </> 
  );
}
