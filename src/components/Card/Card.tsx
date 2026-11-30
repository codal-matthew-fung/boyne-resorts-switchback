import type { ComponentPropsWithoutRef, ElementType } from 'react';
import { Text } from '@/components/Text';
import { Divider } from '@/components/Divider';
import { Button } from '@/components/Button';
import Image from 'next/image';

type CardOwnProps<T extends ElementType> = {
  as?: T;
  className?: string;
  cardHeading: string;
  cardSubcopy: string;
  cardImage?: string;
  priceLabel: string;
  price: number;
  inverse?: boolean;
  buttonText: string;
  buttonHref: string;
  buttonTextSecondary?: string;
  buttonSecondaryHref?: string;
};

export type CardProps<T extends ElementType = ElementType> = CardOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof CardOwnProps<T>>;

export const Card = (cardProps: CardProps) => {
  const {
    cardHeading,
    cardSubcopy,
    cardImage,
    priceLabel,
    price,
    inverse,
    as,
    buttonText,
    buttonHref,
    buttonTextSecondary,
    buttonSecondaryHref
  } = cardProps;
  const Tag = as ?? 'div';
  const Container = as == 'span' ? 'span' : 'div';
  const isInverse = inverse;
  const cardColor = isInverse
    ? 'bg-inverse-surface-raised border-inverse-subtle/40'
    : 'bg-default-surface-raised border-border-subtle/40';
  const textColor = isInverse ? 'text-inverse-primary' : 'text-default-primary';
  const hasPrimary = Boolean(buttonText?.trim());
  const hasSecondary = Boolean(buttonTextSecondary?.trim());
  return (
    <Tag className={`${cardColor} grid grid-cols-1 grid-rows-2 border`}>
      <Container className="relative">
        {cardImage && (
          <Image
            src={cardImage}
            alt=""
            fill
            objectFit="cover"
            className="aspect-4/3"
          />
        )}
      </Container>
      <Container className="p-component-lg gap-component-lg flex flex-col items-start justify-start">
        <Container className="flex flex-col gap-2">
          <Text variant="heading-h5" as="h3" className={textColor}>
            {cardHeading}
          </Text>
          <Text variant="body-md" as="p" className={textColor}>
            {cardSubcopy}
          </Text>
        </Container>
        <Divider type="Subtle" color={isInverse ? 'Inverse' : 'Default'} />
        <Container className="flex flex-col gap-2">
          <Text variant="body-sm" as="p" className={textColor}>
            {priceLabel}
          </Text>
          <Text variant="heading-h6" as="p" className={textColor}>
            From ${price}
          </Text>
        </Container>
        <Container className="flex items-start justify-center gap-2.5">
          {hasSecondary && buttonSecondaryHref && (
            <Button
              href={buttonSecondaryHref}
              variant="outline"
              color="primary"
              inverse={isInverse}
              size="lg"
            >
              {buttonTextSecondary}
            </Button>
          )}
          {hasPrimary && (
            <Button
              href={buttonHref}
              variant="solid"
              color="primary"
              inverse={isInverse}
              size="lg"
            >
              {buttonText}
            </Button>
          )}
        </Container>
      </Container>
    </Tag>
  );
};
