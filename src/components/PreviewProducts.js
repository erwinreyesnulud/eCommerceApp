import {Col, Card} from "react-bootstrap";
import { Link } from "react-router-dom";

// props = data={data[numbers[i]]}, key={data[numbers[i]]._id}, breakPoint={2}
export default function PreviewProducts(props){

	// these are the props received from FeaturedProducts
	const {breakPoint, data} = props;
	const {_id, name, description, price} = data;

	return(
		<Col xs={12} md={breakPoint}>
			<Card className="cardHighlight mx-2">
				<Card.Body>
			        <Card.Title>{name}</Card.Title>
			        <Card.Text>
			          {description}
			        </Card.Text>
		      </Card.Body>
		      <Card.Footer className="text-muted">
		      		<h5>P {price}</h5>
		      		<Link className="btn btn-primary" to={`/products/${_id}`}>Details</Link>
		  		</Card.Footer>
			</Card>
		</Col>
	)
}