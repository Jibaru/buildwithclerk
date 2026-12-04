import { antenna } from './antenna'
import { bridge } from './bridge'
import { broadcast } from './broadcast'
import { cafe } from './cafe'
import { castle } from './castle'
import { colonnade } from './colonnade'
import { crypt } from './crypt'
import { datacenter } from './datacenter'
import { fair } from './fair'
import { hangar } from './hangar'
import { harbour } from './harbour'
import { hq } from './hq'
import { library } from './library'
import { lighthouse } from './lighthouse'
import { mansion } from './mansion'
import { market } from './market'
import { office } from './office'
import { pits } from './pits'
import { plaza } from './plaza'
import { radio } from './radio'
import { station } from './station'
import { tent } from './tent'
import { tvHouse } from './tvHouse'
import type { Building } from './types'
import { workshop } from './workshop'

export type { Building, BuildingSpec } from './types'

/** Every illustrated archetype, keyed by its `key`. */
export const BUILDINGS: Record<string, Building> = {
  hq,
  castle,
  tvHouse,
  plaza,
  lighthouse,
  antenna,
  market,
  radio,
  cafe,
  pits,
  workshop,
  station,
  bridge,
  mansion,
  crypt,
  harbour,
  fair,
  office,
  datacenter,
  hangar,
  broadcast,
  colonnade,
  library,
  tent,
}

/** The archetype for a key, falling back to the office block for unknown keys. */
export function buildingFor(key: string): Building {
  return BUILDINGS[key] ?? office
}
