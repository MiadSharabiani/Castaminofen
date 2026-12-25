import { Transform, Type } from 'class-transformer';
import {
  IsBoolean, IsEnum, IsInt, IsObject, IsOptional, IsString, IsUrl,
  Max, MaxLength, Min
} from 'class-validator';
import {
  DiscoverySourceType,
  DiscoveredPodcastStatus,
  PersianLanguageClassification
} from '../generated/prisma/enums';

export class CreateDiscoverySourceDto {
  @IsString() @MaxLength(80) key!: string;
  @IsString() @MaxLength(180) name!: string;
  @IsEnum(DiscoverySourceType) providerType!: DiscoverySourceType;
  @IsOptional() @IsBoolean() enabled?: boolean;
  @IsOptional() @IsObject() configuration?: Record<string, unknown>;
}

export class UpdateDiscoverySourceDto {
  @IsOptional() @IsString() @MaxLength(180) name?: string;
  @IsOptional() @IsBoolean() enabled?: boolean;
  @IsOptional() @IsObject() configuration?: Record<string, unknown>;
}

export class CandidateQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number;
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsEnum(DiscoveredPodcastStatus) status?: DiscoveredPodcastStatus;
  @IsOptional() @IsEnum(PersianLanguageClassification) classification?: PersianLanguageClassification;
  @IsOptional() @IsString() sourceId?: string;
  @IsOptional() @Transform(({ value }) => value === 'true' ? true : value === 'false' ? false : value) @IsBoolean() imported?: boolean;
}

export class DecisionDto {
  @IsOptional() @IsString() @MaxLength(2000) reason?: string;
}

export class ReclassifyDto {
  @IsEnum(PersianLanguageClassification) classification!: PersianLanguageClassification;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100) score?: number;
  @IsOptional() @IsString() @MaxLength(2000) reason?: string;
}

export class MergeDuplicateDto {
  @IsString() targetPodcastId!: string;
  @IsOptional() @IsString() @MaxLength(2000) reason?: string;
}

export class ManualDiscoveryDto {
  @IsOptional() @IsUrl({ require_protocol: true, protocols: ['http', 'https'] }) feedUrl?: string;
  @IsOptional() @IsUrl({ require_protocol: true, protocols: ['http', 'https'] }) websiteUrl?: string;
  @IsOptional() @IsUrl({ require_protocol: true, protocols: ['http', 'https'] }) externalUrl?: string;
}
