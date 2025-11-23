FROM node:21-alpine as build

RUN npm install serve -g

RUN adduser -D nonroot
RUN mkdir /home/react/ && chown -R nonroot:nonroot /home/react
WORKDIR /home/react
USER nonroot

COPY --chown=nonroot:nonroot . /home/react

RUN npm install
RUN npm run build
# RUN npm run test

CMD ["serve", "-s", "build", "-l", "80"]
