import {
  AdjustmentsHorizontalIcon,
  ArrowDownIcon,
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowUpIcon,
  Bars3BottomLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  Cog6ToothIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  HandRaisedIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  MusicalNoteIcon,
  PlayIcon,
  PlusIcon,
  SpeakerWaveIcon,
  Squares2X2Icon,
  StopIcon,
  SwatchIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const DAFTAR_IKON = {
  atur: AdjustmentsHorizontalIcon,
  panahBawah: ArrowDownIcon,
  pasang: ArrowDownTrayIcon,
  reset: ArrowPathIcon,
  panahAtas: ArrowUpIcon,
  pola: Bars3BottomLeftIcon,
  centang: CheckIcon,
  bukaBawah: ChevronDownIcon,
  kembali: ChevronLeftIcon,
  lanjut: ChevronRightIcon,
  bukaAtas: ChevronUpIcon,
  pengaturan: Cog6ToothIcon,
  laptop: ComputerDesktopIcon,
  hp: DevicePhoneMobileIcon,
  genjreng: HandRaisedIcon,
  cari: MagnifyingGlassIcon,
  kurang: MinusIcon,
  musik: MusicalNoteIcon,
  mulai: PlayIcon,
  tambah: PlusIcon,
  suara: SpeakerWaveIcon,
  chord: Squares2X2Icon,
  berhenti: StopIcon,
  warna: SwatchIcon,
  hapus: TrashIcon,
  tutup: XMarkIcon
};

export function Ikon({ nama, kecil = false, className = '' }) {
  const Komponen = DAFTAR_IKON[nama];
  if (!Komponen) return null;
  const dasar = kecil ? 'ui-ikon-sm' : 'ui-ikon';
  return <Komponen className={className ? `${dasar} ${className}` : dasar} aria-hidden="true" />;
}
