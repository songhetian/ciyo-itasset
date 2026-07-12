import { prisma } from './prisma.js';

export type EntityType =
  | 'device'
  | 'apply'
  | 'category'
  | 'model'
  | 'post'
  | 'customField'
  | 'customForm'
  | 'msgTemplate';

interface EntityConfig {
  codeField: string;
  orderField: string;
}

const entityConfigs: Record<EntityType, EntityConfig> = {
  device: {
    codeField: 'deviceNo',
    orderField: 'deviceNo',
  },
  apply: {
    codeField: 'applyNo',
    orderField: 'applyNo',
  },
  category: {
    codeField: 'code',
    orderField: 'code',
  },
  model: {
    codeField: 'modelNumber',
    orderField: 'modelNumber',
  },
  post: {
    codeField: 'postCode',
    orderField: 'postCode',
  },
  customField: {
    codeField: 'fieldKey',
    orderField: 'fieldKey',
  },
  customForm: {
    codeField: 'formCode',
    orderField: 'formCode',
  },
  msgTemplate: {
    codeField: 'templateCode',
    orderField: 'templateCode',
  },
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function padSequence(seq: number, length: number = 4): string {
  return String(seq).padStart(length, '0');
}

export function getNextSequence(lastCode: string | null | undefined, prefix: string): number {
  if (!lastCode) return 1;

  const pattern = new RegExp(`^${prefix}-\\d{8}-(\\d+)$`);
  const match = lastCode.match(pattern);

  if (!match) return 1;

  const currentSeq = parseInt(match[1], 10);
  return currentSeq + 1;
}

export async function generateCode(
  entityType: EntityType,
  prefix: string
): Promise<string> {
  const config = entityConfigs[entityType];
  const now = new Date();
  const dateStr = formatDate(now);
  const codePrefix = `${prefix}-${dateStr}-`;

  const prismaModel = (prisma as any)[entityType];

  const lastRecord = await prismaModel.findFirst({
    where: {
      [config.codeField]: {
        startsWith: codePrefix,
      },
    },
    orderBy: {
      [config.orderField]: 'desc',
    },
    select: {
      [config.codeField]: true,
    },
  });

  const lastCode = lastRecord?.[config.codeField];
  const nextSeq = getNextSequence(lastCode, prefix);

  return `${prefix}-${dateStr}-${padSequence(nextSeq)}`;
}
