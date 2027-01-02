declare module "vanta/dist/vanta.net.min.js" {
  import type * as Three from "three";
  type NetOptions = {
    el: HTMLElement;
    THREE: typeof Three & { VertexColors: boolean };
    backgroundColor: number;
    color: number;
    points: number;
    maxDistance: number;
    spacing: number;
    showDots: boolean;
    mouseControls: boolean;
    touchControls: boolean;
    gyroControls: boolean;
    scale: number;
    scaleMobile: number;
  };
  export default function NET(options: NetOptions): { destroy: () => void };
}