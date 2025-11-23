FROM python:3.11.7

#RUN apk update
#RUN apk add alpine-sdk

RUN adduser --disabled-password nonroot
RUN mkdir /home/app/ && chown -R nonroot:nonroot /home/app
RUN mkdir -p /var/log/flask-app && touch /var/log/flask-app/flask-app.err.log && touch /var/log/flask-app/flask-app.out.log
RUN chown -R nonroot:nonroot /var/log/flask-app
WORKDIR /home/app
USER nonroot

COPY --chown=nonroot:nonroot . /home/app

RUN pip install --upgrade pip
RUN pip install -r requirements.txt --no-warn-script-location

EXPOSE 5000

# CMD ["python", "-m", "flask", "run", "--host", "0.0.0.0", "--port", "5000"]

RUN pip install gunicorn

RUN cd gpx_function && python -m unittest query_upload_gpx_test.py && cd ..
RUN python -m unittest auth_test.py
RUN python -m unittest profile_test.py
RUN python -m unittest friends_test.py
RUN python -m unittest membership_test.py
RUN python -m unittest groups_test.py
RUN python -m unittest map_test.py

CMD ["python", "-m", "gunicorn", "-b", "0.0.0.0:8080", "wsgi:app"]
