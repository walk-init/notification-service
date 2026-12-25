# Builder stage

FROM node:22.19.0 AS builder

WORKDIR /app

RUN corepack enable && corepack prepare yarn@4.17.0 --activate

COPY package.json yarn.lock .yarnrc.yml ./

RUN yarn install

COPY . .

RUN yarn build

# Runner stage

FROM node:22.19.0 AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package.json yarn.lock ./

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/infrastructure/mail/templates ./src/infrastructure/mail/templates

CMD ["node", "dist/main"]
