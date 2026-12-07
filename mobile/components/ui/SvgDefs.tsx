import type { ComponentType, ComponentProps, PropsWithChildren } from "react";
import { Defs } from "react-native-svg";

const SvgDefs = Defs as ComponentType<
  PropsWithChildren<ComponentProps<typeof Defs>>
>;

export default SvgDefs;
