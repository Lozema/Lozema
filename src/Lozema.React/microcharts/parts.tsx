/** @jsxImportSource react */
import { MICRO_HEIGHT, microBullet, microDelta, microShare, microSteps, type Micro, type MicroBulletOptions, type MicroDeltaOptions, type MicroShareOptions, type MicroStep, type MicroStepsOptions } from '@lozema/core/microcharts';
import { createElement } from 'react';
import { useReader } from '../index';

interface Quiet {
  /** The number is only read out, because it stands in a column of its own. */
  quiet?: boolean | undefined;
}
export type { MicroStep };
export interface MicroBulletProps extends MicroBulletOptions, Quiet {}
export interface MicroDeltaProps extends MicroDeltaOptions, Quiet {}
export interface MicroShareProps extends MicroShareOptions, Quiet {}
export interface MicroStepsProps extends MicroStepsOptions, Quiet {}

function Drawn({ micro: { width, shapes, short, text }, quiet = false }: Quiet & { micro: Micro }) {
  return (
    <span className="lz-micro">
      <svg width={width} height={MICRO_HEIGHT} aria-hidden="true">
        {shapes.map(([tag, { class: className, ...rest }], at) => createElement(tag, { ...rest, className, key: at }))}
      </svg>
      {quiet ? null : <bdi className="lz-num" aria-hidden="true">{short}</bdi>}
      <span className="lz-sr">{text}</span>
    </span>
  );
}

/** A value against its target, as high as a line of text. */
export function MicroBullet({ quiet, ...options }: MicroBulletProps) {
  return <Drawn quiet={quiet} micro={microBullet(options, useReader())} />;
}
/** How much a value changed, up or down from the middle. */
export function MicroDelta({ quiet, ...options }: MicroDeltaProps) {
  return <Drawn quiet={quiet} micro={microDelta(options, useReader())} />;
}
/** A part of a whole, as high as a line of text. */
export function MicroShare({ quiet, ...options }: MicroShareProps) {
  return <Drawn quiet={quiet} micro={microShare(options, useReader())} />;
}
/** How far a record is on its way, such as an order. */
export function MicroSteps({ quiet, ...options }: MicroStepsProps) {
  return <Drawn quiet={quiet} micro={microSteps(options, useReader())} />;
}
