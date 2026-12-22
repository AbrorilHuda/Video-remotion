import { MyComposition } from "./Composition";
import { MargaseraPromo } from "./MargaseraPromo";
import { MargaseraAppBooking } from "./MargaseraAppBooking";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MargaseraAppBooking />
      <MargaseraPromo />
      <MyComposition />
    </>
  );
};
