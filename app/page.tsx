import { ExampleCards } from "./_components/example-cards";
import { ScenarioForm } from "./_components/scenario-form";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col justify-center px-page py-page">
      <div className="mx-auto w-full max-w-wide">
        <div className="text-center">
          <h1 className="text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            Ano ang parusa?
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-balance text-base leading-relaxed text-muted sm:text-lg">
            Ilarawan ang nangyari sa simpleng salita. Ibibigay namin ang posibleng parusa, ang
            sipi sa batas, at ang susunod mong hakbang.
          </p>
        </div>

        <div className="mt-8">
          <ScenarioForm />
        </div>

        <div className="mt-block">
          <ExampleCards />
        </div>
      </div>
    </div>
  );
}
